// Arizona Bootstrap's JavaScript ships without types; this declares only what the adapter uses.
declare module 'arizona-bootstrap/dist/js/arizona-bootstrap.bundle.js' {
  type Tab = { dispose(): void };
  const arizonaBootstrap: { Tab: { getOrCreateInstance(element: Element): Tab } };
  export default arizonaBootstrap;
}
