// Storybook adapter: how @az-digital/storybook-addon-libraries draws this
// library's components. The markup it shows is exactly what each render function returns.
// eslint-disable-next-line @typescript-eslint/triple-slash-reference -- an ambient declaration for an untyped package can't be imported.
/// <reference path="./arizona-bootstrap.d.ts" />
import type { ComponentAdapter, LibraryAdapter } from '@az-digital/storybook-addon-libraries';
import {
  escapeHtml,
  renderArizonaHeader,
  renderButton,
  renderCallToActionCard,
  renderCard,
  renderFullscreenNavigation,
  renderIconCard,
  renderImageCard,
  renderLinkCard,
  renderQuickLinksCard,
  renderTitleOnImageCard,
  type ArizonaHeaderProps,
  type ButtonProps,
  type CallToActionCardProps,
  type CardProps,
  type FullscreenNavigationProps,
  type FullscreenNavigationSearchPlacement,
  type IconCardProps,
  type ImageCardProps,
  type LinkCardProps,
  type QuickLinksCardProps,
  type TitleOnImageCardProps,
} from '../src';

/** The shared props a fullscreen navigation story passes to every library. */
type FullscreenNavigationStoryProps = Omit<FullscreenNavigationProps, 'renderSearch'> & {
  search: boolean;
};

// A site's own search form, in the markup Arizona Bootstrap's search styles expect.
const siteSearch = (placement: FullscreenNavigationSearchPlacement) => {
  const id = escapeHtml(`site-search-${placement}`);
  return `<form action="#">
  <label class="visually-hidden" for="${id}">Search site</label>
  <div class="input-group">
    <input id="${id}" class="form-control" type="search" name="q" autocomplete="off" placeholder="Search">
    <button class="btn" type="submit" aria-label="Submit search">
      <span class="az-search-icon" aria-hidden="true"></span>
    </button>
  </div>
</form>`;
};

const fullscreenNavigationMarkup = ({ search, ...props }: FullscreenNavigationStoryProps) =>
  renderFullscreenNavigation({
    ...props,
    renderSearch: search ? siteSearch : undefined,
  });

const loadArizonaBootstrap = async () => (await import('arizona-bootstrap/dist/js/arizona-bootstrap.bundle.js')).default;

const brandHeader: ComponentAdapter<ArizonaHeaderProps> = {
  render: (props, container) => {
    container.innerHTML = renderArizonaHeader(props);
    if (props.headerButtons) void loadArizonaBootstrap();
    return () => {
      const panel = container.querySelector('#azMobileNavExample');
      if (!panel) return;
      void loadArizonaBootstrap().then(({ Offcanvas }) => Offcanvas.getInstance(panel)?.dispose());
      document.querySelectorAll('.offcanvas-backdrop').forEach((backdrop) => backdrop.remove());
      document.body.classList.remove('offcanvas-open');
      document.body.style.removeProperty('overflow');
      document.body.style.removeProperty('padding-right');
    };
  },
  source: (props) => renderArizonaHeader(props),
};

const fullscreenNavigation: ComponentAdapter<FullscreenNavigationStoryProps> = {
  render: (props, container) => {
    let active = true;
    let observer: ResizeObserver | undefined;
    let modal: Element | null = null;
    // Arizona Bootstrap's bundle, as sites load it, enables the menu when it loads,
    // so import it before adding the markup, then enable this copy of the menu.
    // (Its 5.3.0 ESM build throws when it loads.)
    void loadArizonaBootstrap().then((ab) => {
      if (!active) return;
      container.innerHTML = fullscreenNavigationMarkup(props);
      // The bar is fixed to the top of the page. In a docs example, the transform
      // makes this box its containing block, and the box takes the bar's height.
      const bar = container.querySelector('nav.navbar-az-fullscreen')!;
      const box = document.createElement('div');
      box.style.transform = 'translateZ(0)';
      bar.before(box);
      box.append(bar);
      observer = new ResizeObserver(() => {
        box.style.height = `${bar.getBoundingClientRect().height}px`;
      });
      observer.observe(bar);
      // Storybook's docs block is transformed too, which would trap the menu in
      // the example. Move it to the body, as React Bootstrap's portal does.
      modal = container.querySelector('.navbar-az-fullscreen-modal');
      if (modal) document.body.append(modal);
      ab.enableNavbarAzFullscreen();
      ab.enableNavbarAzFullscreenMobileNav();
    });
    return () => {
      active = false;
      observer?.disconnect();
      if (!modal) return;
      const menu = modal;
      void loadArizonaBootstrap().then(({ Modal }) => Modal.getInstance(menu)?.dispose());
      menu.remove();
      // An open menu leaves its backdrop and scroll lock on the page.
      document.querySelectorAll('.modal-backdrop').forEach((backdrop) => backdrop.remove());
      document.body.classList.remove('modal-open');
      document.body.style.removeProperty('overflow');
      document.body.style.removeProperty('padding-right');
    };
  },
  source: fullscreenNavigationMarkup,
};

export default {
  components: {
    'brand-header': brandHeader,
    button: {
      render: (props: ButtonProps) => renderButton(props),
      source: (props: ButtonProps) => renderButton(props),
    },
    card: {
      render: (props: CardProps) => renderCard(props),
      source: (props: CardProps) => renderCard(props),
    },
    'call-to-action-card': {
      render: (props: CallToActionCardProps) => renderCallToActionCard(props),
      source: (props: CallToActionCardProps) => renderCallToActionCard(props),
    },
    'fullscreen-navigation': fullscreenNavigation,
    'icon-card': {
      render: (props: IconCardProps) => renderIconCard(props),
      source: (props: IconCardProps) => renderIconCard(props),
    },
    'image-card': {
      render: (props: ImageCardProps) => renderImageCard(props),
      source: (props: ImageCardProps) => renderImageCard(props),
    },
    'link-card': {
      render: (props: LinkCardProps) => renderLinkCard(props),
      source: (props: LinkCardProps) => renderLinkCard(props),
    },
    'quick-links-card': {
      render: (props: QuickLinksCardProps) => renderQuickLinksCard(props),
      source: (props: QuickLinksCardProps) => renderQuickLinksCard(props),
    },
    'title-on-image-card': {
      render: (props: TitleOnImageCardProps) => renderTitleOnImageCard(props),
      source: (props: TitleOnImageCardProps) => renderTitleOnImageCard(props),
    },
  },
} satisfies LibraryAdapter;
