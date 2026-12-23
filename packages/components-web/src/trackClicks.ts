type ClickEvent = {
  event: 'shadow_event_click';
  shadow_event: {
    /** The element clicked, such as `az-button`. */
    component: string;
    elementInnerText: string;
    /** The link's full URL, or empty for a button. */
    elementUrl: string;
    inShadowDom: true;
  };
};

// Tag Manager sees a click inside a shadow root as a click on the custom element,
// so its link triggers and Click URL miss the link. This finds the link or button
// that was really clicked, in the page's data layer format.
function pushClick(event: MouseEvent) {
  const control = event.composedPath().find(
    (node): node is HTMLElement => node instanceof HTMLElement && node.matches('a[href], button'),
  );
  const root = control?.getRootNode();
  // Tag Manager already sees links and buttons outside shadow roots.
  if (!control || !(root instanceof ShadowRoot) || !root.host.localName.startsWith('az-')) return;

  // A slotted label belongs to the element, not to the control in its shadow root.
  const text = control.innerText.trim() || (root.host as HTMLElement).innerText.trim();
  const entry: ClickEvent = {
    event: 'shadow_event_click',
    shadow_event: {
      component: root.host.localName,
      elementInnerText: text,
      elementUrl: control instanceof HTMLAnchorElement ? control.href : '',
      inShadowDom: true,
    },
  };
  const page = window as Window & { dataLayer?: unknown[] };
  (page.dataLayer ??= []).push(entry);
}

/**
 * Sends clicks on links and buttons inside this package's elements to Google Tag
 * Manager, as a `shadow_event_click` event in `window.dataLayer`. Call it once per
 * page; calling it again changes nothing. Returns a function that stops it.
 */
export function trackClicks() {
  // Capturing, so a page's stopPropagation() doesn't hide the click.
  document.addEventListener('click', pushClick, { capture: true });
  return () => document.removeEventListener('click', pushClick, { capture: true });
}
