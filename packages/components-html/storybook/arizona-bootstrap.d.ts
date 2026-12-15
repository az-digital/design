// The parts of Arizona Bootstrap's JavaScript bundle the adapter uses. The package ships no types.
declare module 'arizona-bootstrap/dist/js/arizona-bootstrap.bundle.js' {
  const arizonaBootstrap: {
    Modal: {
      getInstance(element: Element): { dispose(): void } | null;
    };
    Offcanvas: {
      getInstance(element: Element): { dispose(): void } | null;
    };
    enableNavbarAzFullscreen(): void;
    enableNavbarAzFullscreenMobileNav(): void;
  };
  export default arizonaBootstrap;
}
