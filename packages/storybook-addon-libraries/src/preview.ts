/// <reference types="vite/client" />

// Preview annotation (loaded by Storybook from this package's `./preview`
// export): declares the `library` global, shows the selected library's source
// in the Code panel, and loads the selected library's stylesheets.
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import type { AfterEach, ProjectAnnotations, Renderer } from 'storybook/internal/types';
import { addons } from 'storybook/preview-api';
import { GLOBAL, PARAMETER } from './constants';
import { defaultLibrary, getLibrary, libraries, taggedLibraries } from './registry';
import type { LibrariesParameter, LibrarySummary } from './types';

/** What Storybook sends with SET_GLOBALS and GLOBALS_UPDATED. */
type GlobalsEvent = { globals: Record<string, unknown> };

const STYLESHEET_ATTRIBUTE = 'data-az-library-stylesheet';

/**
 * Each stylesheet link this addon added, and a promise that settles once it has
 * loaded or failed, or once the addon removes it. A link fires `load` or
 * `error` only once, and a removed one fires neither, so the promise is made
 * when the link is added and reused by every later wait.
 */
const linkLoads = new WeakMap<HTMLLinkElement, { done: Promise<void>; settle: () => void }>();

function addStylesheet(href: string) {
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
  link.setAttribute(STYLESHEET_ATTRIBUTE, '');
  let settle = () => {};
  const done = new Promise<void>((resolve) => {
    settle = resolve;
  });
  link.addEventListener('load', settle, { once: true });
  link.addEventListener('error', settle, { once: true });
  linkLoads.set(link, { done, settle });
  document.head.append(link);
  return link;
}

/**
 * Loads the selected library's stylesheets and removes the ones this addon
 * added for another library. A stylesheet the page already loads some other
 * way (for example in preview-head.html) is left alone. Resolves once every
 * stylesheet this addon added has loaded, failed, or been removed.
 */
export function loadLibraryStylesheets(key: unknown): Promise<void> {
  const wanted = new Set(getLibrary(key)?.stylesheets ?? []);
  for (const link of document.querySelectorAll<HTMLLinkElement>(`link[${STYLESHEET_ATTRIBUTE}]`)) {
    if (wanted.has(link.getAttribute('href') ?? '')) continue;
    link.remove();
    linkLoads.get(link)?.settle();
  }
  const pending: Promise<void>[] = [];
  for (const href of wanted) {
    const link = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].find((existing) => existing.getAttribute('href') === href) ?? addStylesheet(href);
    const load = linkLoads.get(link);
    if (load) pending.push(load.done);
  }
  return Promise.all(pending).then(() => undefined);
}

/** The Code panel's source: the selected library's code for the story's args. */
function librarySource(code: string, context: { globals: Record<string, unknown>; args: Record<string, unknown>; parameters: Record<string, unknown>; tags?: string[] }) {
  const parameter = context.parameters[PARAMETER] as LibrariesParameter | undefined;
  if (!parameter) return code;
  const library = getLibrary(context.globals[GLOBAL]);
  if (!library) return code;
  const tagged = taggedLibraries(context.tags);
  const adapter = library.adapter?.components[parameter.component];
  if (library.ref) return `<!-- ${library.title} renders in its own Storybook: ${library.ref} -->`;
  if (!adapter || (tagged && !tagged.includes(library.key))) return `<!-- ${library.title} doesn't have this component yet. -->`;
  return adapter.source(parameter.props(context.args));
}

/** How long a custom element gets to be defined and finish its first render. */
const READY_TIMEOUT_MS = 5000;

/** Rejects with `message` after `ms`, unless `work` settles first; the timer never outlives the race. */
async function within<T>(ms: number, message: string, work: PromiseLike<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([work, new Promise<never>((_resolve, reject) => (timer = setTimeout(() => reject(new Error(message)), ms)))]);
  } finally {
    clearTimeout(timer);
  }
}

const HTML_NAMESPACE = 'http://www.w3.org/1999/xhtml';

/**
 * Waits until every custom element under `root` is defined and has drawn
 * itself, including the ones inside other elements' open shadow roots. A
 * custom element draws its shadow DOM after it is inserted (Lit does it in a
 * microtask), so a check run straight after the story mounts could see it
 * empty, and an empty element can't fail anything.
 */
async function whenElementsReady(root: ParentNode): Promise<void> {
  for (const element of root.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('*')) {
    // Only HTML elements can be custom elements: SVG and MathML have hyphenated
    // names of their own (`font-face`, `annotation-xml`) that `whenDefined` rejects.
    if (element.namespaceURI === HTML_NAMESPACE && element.localName.includes('-')) {
      const name = element.localName;
      await within(READY_TIMEOUT_MS, `<${name}> was never defined, so it never drew itself.`, customElements.whenDefined(name));
      await within(READY_TIMEOUT_MS, `<${name}> never finished its first render.`, Promise.resolve(element.updateComplete));
    }
    if (element.shadowRoot) await whenElementsReady(element.shadowRoot);
  }
}

/**
 * Before a story's other checks (the Accessibility addon's among them, which
 * must be registered before this addon so that Storybook's reversed `afterEach`
 * order runs this first), makes sure they see the real component: that the
 * selected library drew it, and that it finished drawing.
 *
 * A placeholder ("doesn't have this component yet") has nothing to check, so
 * a check of it would pass without telling anyone anything. It's only an
 * error where someone asked for the library: in a test run, and in a story
 * that pins its library with `globals` (see "Component coverage" in the
 * Accessibility testing page). While browsing, the toolbar may select a
 * library that lacks the component.
 */
const afterEach: AfterEach<Renderer> = async ({ canvasElement, parameters, globals, storyGlobals, id }) => {
  if (!parameters[PARAMETER]) return;
  // The Vitest addon defines VITEST_STORYBOOK ("true" or "false") only in a test run. Vite swaps in its value only for this exact expression.
  const testing = import.meta.env.VITEST_STORYBOOK !== undefined;
  if (!testing && storyGlobals?.[GLOBAL] === undefined) return;

  const key = String(globals[GLOBAL]);
  const drawn = [...(canvasElement as HTMLElement).querySelectorAll<HTMLElement>('[data-az-library]')];
  if (drawn.length === 0 || drawn.some((element) => element.dataset.azLibrary !== key || !element.hasChildNodes())) {
    throw new Error(
      `${id}: the "${key}" library didn't draw this component, so there is nothing to check. ` +
        `Add the component to that library's adapter, or tag the story with the libraries that have it (lib:*).`,
    );
  }
  await Promise.all(drawn.map((element) => whenElementsReady(element)));
};

const summaries: LibrarySummary[] = libraries.map(({ key, title, status, ref }) => ({ key, title, status, ref }));

const preview: ProjectAnnotations<Renderer> = {
  initialGlobals: defaultLibrary ? { [GLOBAL]: defaultLibrary } : {},
  globalTypes: {
    // No `toolbar` key: the addon's own Library tool draws the menu, since it
    // needs each story's `lib:*` tags. The tool reads `libraries` from here.
    [GLOBAL]: { description: 'Component library', libraries: summaries } as never,
  },
  beforeAll: () => {
    const channel = addons.getChannel();
    // `globals` includes a story's own pinned globals (`globals: { library: 'web' }`);
    // `userGlobals` is only the toolbar's choice, so it would load the wrong library.
    const updateStylesheets = ({ globals }: GlobalsEvent) => {
      void loadLibraryStylesheets(globals[GLOBAL] ?? defaultLibrary);
    };
    channel.on(SET_GLOBALS, updateStylesheets);
    channel.on(GLOBALS_UPDATED, updateStylesheets);
    return () => {
      channel.off(SET_GLOBALS, updateStylesheets);
      channel.off(GLOBALS_UPDATED, updateStylesheets);
    };
  },
  // Globals events above come from Storybook's UI, which a test run doesn't
  // have, so each story also loads its own library's stylesheets and waits for
  // them before it renders. Otherwise it would render and be checked unstyled.
  beforeEach: async ({ globals }) => {
    await loadLibraryStylesheets(globals[GLOBAL] ?? defaultLibrary);
  },
  afterEach,
  parameters: {
    docs: {
      source: { transform: librarySource },
    },
  },
};

export default preview;
