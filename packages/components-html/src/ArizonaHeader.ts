export type ArizonaHeaderProps = {
  variant?: 'blue' | 'red';
  /** Search and Menu header buttons below 992px, which open the off-canvas panel. */
  headerButtons?: boolean;
  /** Fixed to the top of the screen below 992px. On by default, as Arizona Bootstrap's docs show it. */
  fixedOnMobile?: boolean;
  /** The off-canvas panel's id, which its header buttons point at. */
  panelId?: string;
  /** Where the panel's Home header button links: the site's homepage. */
  homeHref?: string;
};

const headerButton = (icon: string, label: string, panelId: string) => `<button data-bs-toggle="offcanvas" type="button" data-bs-target="#${panelId}" aria-controls="${panelId}" class="btn btn-arizona-header">
          <span aria-hidden="true" class="icon material-symbols-rounded">${icon}</span>
          <span class="icon-text">${label}</span>
        </button>`;

// Arizona Bootstrap 5.3's Arizona Header markup
// (https://digital.arizona.edu/arizona-bootstrap/v5/docs/5.3/components/arizona-header/),
// except that the panel's bar takes the header's color, where the docs' example draws it Red.
export function renderArizonaHeader({
  variant = 'blue',
  headerButtons = false,
  fixedOnMobile = true,
  panelId = 'azMobileNav',
  homeHref = '/',
}: ArizonaHeaderProps = {}): string {
  const color = variant === 'red' ? 'red' : 'blue';
  const classes = ['arizona-header', fixedOnMobile && 'az-fixed-header-on-mobile', `bg-${color}`].filter(Boolean).join(' ');
  return `<div class="${classes}">
  <div class="container">
    <div class="row">
      <a class="arizona-logo col-auto" href="https://www.arizona.edu" title="The University of Arizona homepage">
        <img class="arizona-line-logo" alt="The University of Arizona Wordmark Line Logo White" src="https://cdn.digital.arizona.edu/logos/v1.0.0/ua_wordmark_line_logo_white_rgb.min.svg" fetchpriority="high">
      </a>${
        headerButtons
          ? `
      <div class="d-lg-none d-flex col-auto px-0">
        ${headerButton('search', 'Search', panelId)}
        ${headerButton('menu', 'Menu', panelId)}
        <div class="offcanvas offcanvas-end mw-100 w-100 bg-white d-flex d-lg-none overflow-y-auto" tabindex="-1" id="${panelId}">
          <div class="offcanvas-header sticky-top p-0 mb-2 text-bg-${color} d-flex justify-content-between align-items-center">
            <a href="${homeHref}" class="btn btn-arizona-header">
              <span aria-hidden="true" class="icon material-symbols-rounded">home</span>
              <span class="icon-text">Home</span>
            </a>
            <button data-bs-toggle="offcanvas" data-bs-target="#${panelId}" aria-controls="${panelId}" class="btn btn-arizona-header">
              <span aria-hidden="true" class="icon material-symbols-rounded">close</span>
              <span class="icon-text">Close</span>
            </button>
          </div>
        </div>
      </div>`
          : ''
      }
    </div>
  </div>
</div>`;
}
