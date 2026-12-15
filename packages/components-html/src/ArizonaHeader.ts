export type ArizonaHeaderProps = {
  variant?: 'blue' | 'red';
  headerButtons?: boolean;
};

const headerButton = (icon: string, label: string, id = '') => `<button data-bs-toggle="offcanvas" type="button" data-bs-target="#azMobileNavExample" aria-controls="azMobileNavExample" class="btn btn-arizona-header"${id ? ` id="${id}"` : ''}>
          <span aria-hidden="true" class="icon material-symbols-rounded">${icon}</span>
          <span class="icon-text">${label}</span>
        </button>`;

const mobileMenu = (color: NonNullable<ArizonaHeaderProps['variant']>) => `<div class="offcanvas offcanvas-end mw-100 w-100 bg-white d-flex d-lg-none overflow-y-auto" tabindex="-1" id="azMobileNavExample" aria-label="Mobile navigation">
  <div class="offcanvas-header sticky-top p-0 mb-2 text-bg-${color} d-flex justify-content-between align-items-center">
    <a href="#" class="btn btn-arizona-header">
      <span aria-hidden="true" class="icon material-symbols-rounded">home</span>
      <span class="icon-text">Home</span>
    </a>
    <button data-bs-toggle="offcanvas" data-bs-target="#azMobileNavExample" aria-controls="azMobileNavExample" class="btn btn-arizona-header">
      <span aria-hidden="true" class="icon material-symbols-rounded">close</span>
      <span class="icon-text">Close</span>
    </button>
  </div>
</div>`;

export function renderArizonaHeader({ variant = 'blue', headerButtons = false }: ArizonaHeaderProps = {}): string {
  const color = variant === 'red' ? 'red' : 'blue';
  const headerId = headerButtons ? 'header_arizona_example_1' : 'header_arizona';
  return `<div class="arizona-header az-fixed-header-on-mobile bg-${color}" id="${headerId}">
  <div class="container">
    <div class="row">
      <a class="arizona-logo col-auto" href="https://www.arizona.edu" title="The University of Arizona homepage">
        <img class="arizona-line-logo" alt="The University of Arizona Wordmark Line Logo White" src="https://cdn.digital.arizona.edu/logos/v1.0.0/ua_wordmark_line_logo_white_rgb.min.svg" fetchpriority="high">
      </a>${
        headerButtons
          ? `
      <div class="d-lg-none d-flex col-auto px-0">
        ${headerButton('search', 'Search', 'jsAzSearch')}
        ${headerButton('menu', 'Menu')}
        ${mobileMenu(color)}
      </div>`
          : ''
      }
    </div>
  </div>
</div>`;
}
