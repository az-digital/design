// src/az-brand-header.ts
import { html, LitElement, nothing, svg, unsafeCSS as unsafeCSS2 } from "lit";

// dist/layout.styles.js
var layout_styles_default = "@layer az.layout{:where(.az-container){box-sizing:border-box;width:100%;padding-inline:calc(var(--az-grid-gutter) / 2);margin-inline:auto}:where(.az-grid){grid-template-columns:repeat(var(--az-grid-columns), minmax(0, 1fr));column-gap:var(--az-grid-gutter);display:grid}@media (min-width:576px){:where(.az-container){max-width:var(--az-container-max-width-sm)}}@media (min-width:768px){:where(.az-container){max-width:var(--az-container-max-width-md)}}@media (min-width:992px){:where(.az-container){max-width:var(--az-container-max-width-lg)}}@media (min-width:1200px){:where(.az-container){max-width:var(--az-container-max-width-xl)}}@media (min-width:1400px){:where(.az-container){max-width:var(--az-container-max-width-xxl)}}}";

// ../tokens/dist/tokens.vars.js
var az = {
  "color": {
    "brand": {
      "red": "var(--az-color-brand-red)",
      "blue": "var(--az-color-brand-blue)",
      "tinta": "var(--az-color-brand-tinta)",
      "azurite": "var(--az-color-brand-azurite)",
      "arroyoBlue": "var(--az-color-brand-arroyo-blue)",
      "rain": "var(--az-color-brand-rain)",
      "sonoranRed": "var(--az-color-brand-sonoran-red)",
      "bougainvillea": "var(--az-color-brand-bougainvillea)",
      "saguaro": "var(--az-color-brand-saguaro)",
      "shade": "var(--az-color-brand-shade)",
      "brick": "var(--az-color-brand-brick)",
      "cloud": "var(--az-color-brand-cloud)",
      "caliche": "var(--az-color-brand-caliche)",
      "white": "var(--az-color-brand-white)",
      "black": "var(--az-color-brand-black)",
      "gray": {
        "100": "var(--az-color-brand-gray-100)",
        "200": "var(--az-color-brand-gray-200)",
        "300": "var(--az-color-brand-gray-300)",
        "400": "var(--az-color-brand-gray-400)",
        "500": "var(--az-color-brand-gray-500)",
        "600": "var(--az-color-brand-gray-600)",
        "700": "var(--az-color-brand-gray-700)",
        "800": "var(--az-color-brand-gray-800)",
        "900": "var(--az-color-brand-gray-900)"
      }
    },
    "bg": {
      "card": {
        "cloud": "var(--az-color-bg-card-cloud)",
        "cloudHover": "var(--az-color-bg-card-cloud-hover)",
        "cloudActive": "var(--az-color-bg-card-cloud-active)"
      },
      "button": {
        "red": "var(--az-color-bg-button-red)",
        "redHover": "var(--az-color-bg-button-red-hover)",
        "redActive": "var(--az-color-bg-button-red-active)",
        "blue": "var(--az-color-bg-button-blue)",
        "blueHover": "var(--az-color-bg-button-blue-hover)",
        "blueActive": "var(--az-color-bg-button-blue-active)",
        "rain": "var(--az-color-bg-button-rain)",
        "rainHover": "var(--az-color-bg-button-rain-hover)",
        "rainActive": "var(--az-color-bg-button-rain-active)",
        "white": "var(--az-color-bg-button-white)",
        "whiteHover": "var(--az-color-bg-button-white-hover)",
        "whiteActive": "var(--az-color-bg-button-white-active)"
      }
    },
    "fg": {
      "white": "var(--az-color-fg-white)",
      "blue": "var(--az-color-fg-blue)",
      "tinta": "var(--az-color-fg-tinta)",
      "red": "var(--az-color-fg-red)",
      "rain": "var(--az-color-fg-rain)"
    }
  },
  "breakpoint": {
    "sm": "var(--az-breakpoint-sm)",
    "md": "var(--az-breakpoint-md)",
    "lg": "var(--az-breakpoint-lg)",
    "xl": "var(--az-breakpoint-xl)",
    "xxl": "var(--az-breakpoint-xxl)"
  },
  "spacing": {
    "0": "var(--az-spacing-0)",
    "100": "var(--az-spacing-100)",
    "150": "var(--az-spacing-150)",
    "200": "var(--az-spacing-200)",
    "250": "var(--az-spacing-250)",
    "300": "var(--az-spacing-300)",
    "400": "var(--az-spacing-400)",
    "500": "var(--az-spacing-500)",
    "600": "var(--az-spacing-600)",
    "800": "var(--az-spacing-800)",
    "1000": "var(--az-spacing-1000)",
    "025": "var(--az-spacing-025)",
    "050": "var(--az-spacing-050)",
    "075": "var(--az-spacing-075)"
  },
  "container": {
    "maxWidth": {
      "sm": "var(--az-container-max-width-sm)",
      "md": "var(--az-container-max-width-md)",
      "lg": "var(--az-container-max-width-lg)",
      "xl": "var(--az-container-max-width-xl)",
      "xxl": "var(--az-container-max-width-xxl)"
    }
  },
  "grid": {
    "columns": "var(--az-grid-columns)",
    "gutter": "var(--az-grid-gutter)"
  },
  "radius": {
    "0": "var(--az-radius-0)",
    "1": "var(--az-radius-1)",
    "2": "var(--az-radius-2)",
    "3": "var(--az-radius-3)",
    "4": "var(--az-radius-4)",
    "5": "var(--az-radius-5)",
    "pill": "var(--az-radius-pill)"
  },
  "fontFamily": {
    "sansSerif": "var(--az-font-family-sans-serif)",
    "sansSerifCondensed": "var(--az-font-family-sans-serif-condensed)",
    "serif": "var(--az-font-family-serif)",
    "monospace": "var(--az-font-family-monospace)"
  },
  "fontWeight": {
    "light": "var(--az-font-weight-light)",
    "normal": "var(--az-font-weight-normal)",
    "medium": "var(--az-font-weight-medium)",
    "semibold": "var(--az-font-weight-semibold)",
    "bold": "var(--az-font-weight-bold)"
  },
  "lineHeight": {
    "120": "var(--az-line-height-120)",
    "125": "var(--az-line-height-125)",
    "133": "var(--az-line-height-133)",
    "150": "var(--az-line-height-150)"
  },
  "fontSize": {
    "root": "var(--az-font-size-root)",
    "sm": "var(--az-font-size-sm)",
    "lg": "var(--az-font-size-lg)",
    "h6": "var(--az-font-size-h6)",
    "h5": "var(--az-font-size-h5)",
    "h4": "var(--az-font-size-h4)",
    "h3": "var(--az-font-size-h3)",
    "h2": "var(--az-font-size-h2)",
    "h1": "var(--az-font-size-h1)",
    "button": "var(--az-font-size-button)",
    "serif": {
      "h1": "var(--az-font-size-serif-h1)",
      "h2": "var(--az-font-size-serif-h2)",
      "h3": "var(--az-font-size-serif-h3)",
      "h4": "var(--az-font-size-serif-h4)",
      "h5": "var(--az-font-size-serif-h5)",
      "h6": "var(--az-font-size-serif-h6)"
    },
    "fluid": {
      "h1Min": "var(--az-font-size-fluid-h1-min)",
      "h2Min": "var(--az-font-size-fluid-h2-min)",
      "h3Min": "var(--az-font-size-fluid-h3-min)",
      "h4Min": "var(--az-font-size-fluid-h4-min)",
      "h5Min": "var(--az-font-size-fluid-h5-min)",
      "h6Min": "var(--az-font-size-fluid-h6-min)",
      "serif": {
        "h1Min": "var(--az-font-size-fluid-serif-h1-min)",
        "h2Min": "var(--az-font-size-fluid-serif-h2-min)",
        "h3Min": "var(--az-font-size-fluid-serif-h3-min)",
        "h4Min": "var(--az-font-size-fluid-serif-h4-min)",
        "h5Min": "var(--az-font-size-fluid-serif-h5-min)",
        "h6Min": "var(--az-font-size-fluid-serif-h6-min)",
        "h1": "var(--az-font-size-fluid-serif-h1)",
        "h2": "var(--az-font-size-fluid-serif-h2)",
        "h3": "var(--az-font-size-fluid-serif-h3)",
        "h4": "var(--az-font-size-fluid-serif-h4)",
        "h5": "var(--az-font-size-fluid-serif-h5)",
        "h6": "var(--az-font-size-fluid-serif-h6)"
      },
      "h1": "var(--az-font-size-fluid-h1)",
      "h2": "var(--az-font-size-fluid-h2)",
      "h3": "var(--az-font-size-fluid-h3)",
      "h4": "var(--az-font-size-fluid-h4)",
      "h5": "var(--az-font-size-fluid-h5)",
      "h6": "var(--az-font-size-fluid-h6)"
    }
  },
  "border": {
    "width": {
      "sm": "var(--az-border-width-sm)",
      "md": "var(--az-border-width-md)"
    }
  },
  "opacity": {
    "buttonDisabled": "var(--az-opacity-button-disabled)"
  },
  "focusRing": {
    "width": {
      "sm": "var(--az-focus-ring-width-sm)",
      "md": "var(--az-focus-ring-width-md)",
      "lg": "var(--az-focus-ring-width-lg)"
    }
  }
};

// ../tokens/tokens.json
var tokens_default = {
  az: {
    color: {
      brand: {
        red: {
          $type: "color",
          $value: "#AB0520",
          $description: "Arizona Red, primary color 1."
        },
        blue: {
          $type: "color",
          $value: "#0C234B",
          $description: "Arizona Blue, primary color 2."
        },
        tinta: {
          $type: "color",
          $value: "#03132E"
        },
        azurite: {
          $type: "color",
          $value: "#1E5288"
        },
        "arroyo-blue": {
          $type: "color",
          $value: "#106AB1"
        },
        rain: {
          $type: "color",
          $value: "#81CEEB"
        },
        "sonoran-red": {
          $type: "color",
          $value: "#850000"
        },
        bougainvillea: {
          $type: "color",
          $value: "#C62840"
        },
        saguaro: {
          $type: "color",
          $value: "#7F8B5A"
        },
        shade: {
          $type: "color",
          $value: "#3F7A7A"
        },
        brick: {
          $type: "color",
          $value: "#85372B"
        },
        cloud: {
          $type: "color",
          $value: "#E5EFF7"
        },
        caliche: {
          $type: "color",
          $value: "#F2EFEA"
        },
        white: {
          $type: "color",
          $value: "#FFFFFF"
        },
        black: {
          $type: "color",
          $value: "#000000"
        },
        gray: {
          "100": {
            $type: "color",
            $value: "#F8F9FA"
          },
          "200": {
            $type: "color",
            $value: "#E9ECEF"
          },
          "300": {
            $type: "color",
            $value: "#DEE2E6"
          },
          "400": {
            $type: "color",
            $value: "#CED4DA"
          },
          "500": {
            $type: "color",
            $value: "#ADB5BD"
          },
          "600": {
            $type: "color",
            $value: "#6C757D"
          },
          "700": {
            $type: "color",
            $value: "#495057"
          },
          "800": {
            $type: "color",
            $value: "#343A40"
          },
          "900": {
            $type: "color",
            $value: "#212529"
          }
        }
      },
      bg: {
        card: {
          cloud: {
            $type: "color",
            $value: "{az.color.brand.cloud}",
            $description: "Card fill."
          },
          "cloud-hover": {
            $type: "color",
            $value: "{az.color.brand.blue}",
            $description: "Clickable card fill on hover and with keyboard focus."
          },
          "cloud-active": {
            $type: "color",
            $value: "{az.color.brand.blue}",
            $description: "Clickable card fill while pressed."
          }
        },
        button: {
          red: {
            $type: "color",
            $value: "{color.brand.red}"
          },
          "red-hover": {
            $type: "color",
            $value: "{color.brand.sonoran-red}"
          },
          "red-active": {
            $type: "color",
            $value: "{color.brand.red}"
          },
          blue: {
            $type: "color",
            $value: "{color.brand.blue}"
          },
          "blue-hover": {
            $type: "color",
            $value: "{color.brand.azurite}"
          },
          "blue-active": {
            $type: "color",
            $value: "#3D4F6F"
          },
          rain: {
            $type: "color",
            $value: "{color.brand.rain}"
          },
          "rain-hover": {
            $type: "color",
            $value: "#65C0DB"
          },
          "rain-active": {
            $type: "color",
            $value: "#9AD8EF"
          },
          white: {
            $type: "color",
            $value: "{color.brand.white}"
          },
          "white-hover": {
            $type: "color",
            $value: "{color.brand.gray.200}"
          },
          "white-active": {
            $type: "color",
            $value: "{color.brand.gray.100}"
          }
        }
      },
      fg: {
        white: {
          $type: "color",
          $value: "{color.brand.white}"
        },
        blue: {
          $type: "color",
          $value: "{color.brand.blue}"
        },
        tinta: {
          $type: "color",
          $value: "{color.brand.tinta}"
        },
        red: {
          $type: "color",
          $value: "{color.brand.red}"
        },
        rain: {
          $type: "color",
          $value: "{color.brand.rain}"
        }
      }
    },
    breakpoint: {
      sm: {
        $type: "dimension",
        $value: "576px",
        $description: "Minimum viewport width for the small breakpoint."
      },
      md: {
        $type: "dimension",
        $value: "768px",
        $description: "Minimum viewport width for the medium breakpoint."
      },
      lg: {
        $type: "dimension",
        $value: "992px",
        $description: "Minimum viewport width for the large breakpoint."
      },
      xl: {
        $type: "dimension",
        $value: "1200px",
        $description: "Minimum viewport width for the extra large breakpoint."
      },
      xxl: {
        $type: "dimension",
        $value: "1400px",
        $description: "Minimum viewport width for the extra extra large breakpoint."
      }
    },
    spacing: {
      "0": {
        $type: "dimension",
        $value: "0px"
      },
      "025": {
        $type: "dimension",
        $value: "2px"
      },
      "050": {
        $type: "dimension",
        $value: "4px"
      },
      "075": {
        $type: "dimension",
        $value: "6px"
      },
      "100": {
        $type: "dimension",
        $value: "8px"
      },
      "150": {
        $type: "dimension",
        $value: "12px"
      },
      "200": {
        $type: "dimension",
        $value: "16px"
      },
      "250": {
        $type: "dimension",
        $value: "20px"
      },
      "300": {
        $type: "dimension",
        $value: "24px"
      },
      "400": {
        $type: "dimension",
        $value: "32px"
      },
      "500": {
        $type: "dimension",
        $value: "40px"
      },
      "600": {
        $type: "dimension",
        $value: "48px"
      },
      "800": {
        $type: "dimension",
        $value: "64px"
      },
      "1000": {
        $type: "dimension",
        $value: "80px"
      }
    },
    container: {
      "max-width": {
        sm: {
          $type: "dimension",
          $value: "540px",
          $description: "Maximum container width from the sm breakpoint. Source: current implementation (5.2.2)."
        },
        md: {
          $type: "dimension",
          $value: "720px",
          $description: "Maximum container width from the md breakpoint. Source: current implementation (5.2.2)."
        },
        lg: {
          $type: "dimension",
          $value: "960px",
          $description: "Maximum container width from the lg breakpoint. Source: current implementation (5.2.2)."
        },
        xl: {
          $type: "dimension",
          $value: "1140px",
          $description: "Maximum container width from the xl breakpoint. Source: current implementation (5.2.2)."
        },
        xxl: {
          $type: "dimension",
          $value: "1320px",
          $description: "Maximum container width from the xxl breakpoint. Source: current implementation (5.2.2)."
        }
      }
    },
    grid: {
      columns: {
        $type: "number",
        $value: 12,
        $description: "Number of columns in the shared page grid. Source: current implementation (5.2.2)."
      },
      gutter: {
        $type: "dimension",
        $value: "{spacing.300}",
        $description: "Space between grid columns, 12px on each side of a column. Source: current implementation (5.2.2)."
      }
    },
    radius: {
      "0": {
        $type: "dimension",
        $value: "0px"
      },
      "1": {
        $type: "dimension",
        $value: "4px"
      },
      "2": {
        $type: "dimension",
        $value: "6px"
      },
      "3": {
        $type: "dimension",
        $value: "8px"
      },
      "4": {
        $type: "dimension",
        $value: "16px"
      },
      "5": {
        $type: "dimension",
        $value: "32px"
      },
      pill: {
        $type: "dimension",
        $value: "800px"
      }
    },
    "font-family": {
      "sans-serif": {
        $type: "fontFamily",
        $value: 'proxima-nova, calibri, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"'
      },
      "sans-serif-condensed": {
        $type: "fontFamily",
        $value: 'proxima-nova-condensed, "Arial Narrow", sans-serif'
      },
      serif: {
        $type: "fontFamily",
        $value: 'garamond-premier-pro, "Times New Roman", Georgia, Cambria, Times, serif'
      },
      monospace: {
        $type: "fontFamily",
        $value: 'SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'
      }
    },
    "font-weight": {
      light: {
        $type: "fontWeight",
        $value: 300
      },
      normal: {
        $type: "fontWeight",
        $value: 400
      },
      medium: {
        $type: "fontWeight",
        $value: 500
      },
      semibold: {
        $type: "fontWeight",
        $value: 600
      },
      bold: {
        $type: "fontWeight",
        $value: 700
      }
    },
    "line-height": {
      "120": {
        $type: "number",
        $value: 1.2,
        $description: "Line height, as a multiple of the font size, for the largest headings (H1, H2), at every screen width, and for small and large button labels."
      },
      "125": {
        $type: "number",
        $value: 1.25,
        $description: "Line height, as a multiple of the font size, for third- and fourth-level headings (H3, H4), at every screen width."
      },
      "133": {
        $type: "number",
        $value: 1.3333,
        $description: "Line height, as a multiple of the font size, for fifth- and sixth-level headings (H5, H6), at every screen width, and for card titles and default button labels. The exact ratio is four thirds."
      },
      "150": {
        $type: "number",
        $value: 1.5,
        $description: "Line height, as a multiple of the font size, for body copy, links and any text that wraps to several lines."
      }
    },
    "font-size": {
      root: {
        $type: "dimension",
        $value: "16px"
      },
      sm: {
        $type: "dimension",
        $value: "14px"
      },
      lg: {
        $type: "dimension",
        $value: "20px"
      },
      h6: {
        $type: "dimension",
        $value: "18px",
        $description: "Font size for the sixth-level heading (H6) for content subdivisions within H5 sections in desktop layouts using Proxima Nova."
      },
      h5: {
        $type: "dimension",
        $value: "22px",
        $description: "Font size for the fifth-level heading (H5) for content subdivisions within H4 sections in desktop layouts using Proxima Nova."
      },
      h4: {
        $type: "dimension",
        $value: "28px",
        $description: "Font size for the fourth-level heading (H4) for nested subsections in desktop layouts using Proxima Nova."
      },
      h3: {
        $type: "dimension",
        $value: "32px",
        $description: "Font size for the third-level heading (H3) for subsections within content sections in desktop layouts using Proxima Nova."
      },
      h2: {
        $type: "dimension",
        $value: "38px",
        $description: "Font size for the secondary heading (H2) for major content sections in desktop layouts using Proxima Nova."
      },
      h1: {
        $type: "dimension",
        $value: "44px",
        $description: "Font size for the primary page heading (H1) for desktop layouts using Proxima Nova."
      },
      button: {
        $type: "dimension",
        $value: "18px"
      },
      serif: {
        h1: {
          $type: "dimension",
          $value: "48px",
          $description: "Font size for the primary page heading (H1) for desktop layouts using Garamond Premier Pro."
        },
        h2: {
          $type: "dimension",
          $value: "42px",
          $description: "Font size for the secondary heading (H2) for major content sections in desktop layouts using Garamond Premier Pro."
        },
        h3: {
          $type: "dimension",
          $value: "36px",
          $description: "Font size for the third-level heading (H3) for subsections within content sections in desktop layouts using Garamond Premier Pro."
        },
        h4: {
          $type: "dimension",
          $value: "30px",
          $description: "Font size for the fourth-level heading (H4) for nested subsections in desktop layouts using Garamond Premier Pro."
        },
        h5: {
          $type: "dimension",
          $value: "24px",
          $description: "Font size for the fifth-level heading (H5) for content subdivisions within H4 sections in desktop layouts using Garamond Premier Pro."
        },
        h6: {
          $type: "dimension",
          $value: "20px",
          $description: "Font size for the sixth-level heading (H6) for content subdivisions within H5 sections in desktop layouts using Garamond Premier Pro."
        }
      },
      fluid: {
        "h1-min": {
          $type: "dimension",
          $value: "36px",
          $description: "Font size for the primary page heading (H1) for mobile layouts using Proxima Nova."
        },
        "h2-min": {
          $type: "dimension",
          $value: "32px",
          $description: "Font size for the secondary heading (H2) for major content sections in mobile layouts using Proxima Nova."
        },
        "h3-min": {
          $type: "dimension",
          $value: "28px",
          $description: "Font size for the third-level heading (H3) for subsections within content sections in mobile layouts using Proxima Nova."
        },
        "h4-min": {
          $type: "dimension",
          $value: "26px",
          $description: "Font size for the fourth-level heading (H4) for nested subsections in mobile layouts using Proxima Nova."
        },
        "h5-min": {
          $type: "dimension",
          $value: "22px",
          $description: "Font size for the fifth-level heading (H5) for content subdivisions within H4 sections in mobile layouts using Proxima Nova."
        },
        "h6-min": {
          $type: "dimension",
          $value: "18px",
          $description: "Font size for the sixth-level heading (H6) for content subdivisions within H5 sections in mobile layouts using Proxima Nova."
        },
        serif: {
          "h1-min": {
            $type: "dimension",
            $value: "40px",
            $description: "Font size for the primary page heading (H1) for mobile layouts using Garamond Premier Pro."
          },
          "h2-min": {
            $type: "dimension",
            $value: "36px",
            $description: "Font size for the secondary heading (H2) for major content sections in mobile layouts using Garamond Premier Pro."
          },
          "h3-min": {
            $type: "dimension",
            $value: "32px",
            $description: "Font size for the third-level heading (H3) for subsections within content sections in mobile layouts using Garamond Premier Pro."
          },
          "h4-min": {
            $type: "dimension",
            $value: "28px",
            $description: "Font size for the fourth-level heading (H4) for nested subsections in mobile layouts using Garamond Premier Pro."
          },
          "h5-min": {
            $type: "dimension",
            $value: "24px",
            $description: "Font size for the fifth-level heading (H5) for content subdivisions within H4 sections in mobile layouts using Garamond Premier Pro."
          },
          "h6-min": {
            $type: "dimension",
            $value: "20px",
            $description: "Font size for the sixth-level heading (H6) for content subdivisions within H5 sections in mobile layouts using Garamond Premier Pro."
          }
        }
      }
    },
    border: {
      width: {
        sm: {
          $type: "dimension",
          $value: "1px"
        },
        md: {
          $type: "dimension",
          $value: "2px"
        }
      }
    },
    opacity: {
      "button-disabled": {
        $type: "number",
        $value: 0.65
      }
    },
    "focus-ring": {
      width: {
        sm: {
          $type: "dimension",
          $value: "1px"
        },
        md: {
          $type: "dimension",
          $value: "2px",
          $description: "Width of the keyboard focus ring, everywhere one is drawn, such as links and buttons."
        },
        lg: {
          $type: "dimension",
          $value: "4px"
        }
      }
    }
  },
  $themes: [
    {
      id: "az_collection",
      name: "Mode 1",
      group: "AZ",
      selectedTokenSets: {
        az: "enabled"
      }
    }
  ],
  $metadata: {
    tokenSetOrder: [
      "az"
    ]
  }
};

// src/az-brand-header.styles.ts
import { unsafeCSS } from "lit";
var { sm, lg } = Object.fromEntries(Object.entries(tokens_default.az.breakpoint).map(([name, token]) => [name, token.$value]));
var belowLg = `(width < ${lg})`;
var fromLg = `(width >= ${lg})`;
var headerHeight = "50px";
var focusRing = `
    outline: ${az.focusRing.width.md} solid ${az.color.fg.white};
    outline-offset: calc(-1 * ${az.focusRing.width.md});
    border-radius: 2px;`;
var brandHeaderStyles = unsafeCSS(`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  .header {
    box-sizing: border-box;
    min-height: ${headerHeight};
    background-color: ${az.color.brand.blue};
  }

  :host([color="red"]) .header {
    background-color: ${az.color.brand.red};
  }

  /* The contents, in the page's container (.az-container, from layout.css), with
     the header buttons at its right edge: no padding after them. */
  .content {
    display: flex;
    align-items: center;
    min-height: ${headerHeight};
    padding-right: 0;
  }

  .logo {
    display: flex;
    flex: 0 1 auto;
    align-items: center;
    min-width: 0;
    min-height: ${headerHeight};
    margin-right: auto;
    color: ${az.color.fg.white};
  }

  .logo:focus-visible {${focusRing}
  }

  /* The official white wordmark, unaltered: it keeps its proportions inside this box. */
  .logo img {
    display: block;
    width: 211px;
    max-width: calc(100% - 10px);
    height: 16px;
    /* 10px inside the contents' left padding. */
    margin: 0 0 0 10px;
    object-fit: contain;
  }

  @media (min-width: ${sm}) {
    .logo img {
      width: 266.41px;
      height: 19.8px;
    }
  }

  .buttons {
    display: flex;
  }

  /* Header buttons, and the panel they open, only show below 992px. */
  @media (min-width: ${lg}) {
    .buttons {
      display: none;
    }
  }

  /*
   * The off-canvas panel: a modal dialog the full size of the screen, holding the
   * backdrop and the sheet that slides in from the right edge, the full width of
   * the screen. The contract records the backdrop's fade but not its color, and
   * the full-width sheet covers it, so it has no fill.
   */
  .panel {
    position: fixed;
    inset: 0;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    /* Clip rather than hide: opening moves focus to the Home button, still off
       screen, and a hidden overflow would scroll sideways to show it. */
    overflow: clip;
  }

  .panel::backdrop {
    background: transparent;
  }

  .backdrop {
    position: absolute;
    inset: 0;
    opacity: 0;
    transition: opacity 150ms cubic-bezier(0, 0, 1, 1);
  }

  .sheet {
    position: absolute;
    inset: 0;
    overflow-y: auto;
    background-color: ${az.color.brand.white};
    transform: translateX(100%);
    transition: transform 300ms cubic-bezier(0.42, 0, 0.58, 1);
  }

  .panel.shown .backdrop {
    opacity: 1;
  }

  .panel.shown .sheet {
    transform: none;
  }

  /* The panel's bar, in the header's color: Home and Close, kept in view as the panel scrolls. */
  .sheet-header {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: ${az.spacing["100"]};
    background-color: ${az.color.brand.blue};
  }

  :host([color="red"]) .sheet-header {
    background-color: ${az.color.brand.red};
  }

  @media (prefers-reduced-motion: reduce) {
    .backdrop,
    .sheet {
      transition: none;
    }
  }

  @media ${belowLg} {
    .header {
      height: ${headerHeight};
    }

    :host([fixed-on-mobile]) {
      position: fixed;
      top: 0;
      right: 0;
      left: 0;
      z-index: 100;
    }
  }
`);
var fixedOnMobilePageStyles = `
  @media ${belowLg} {
    html {
      scroll-padding-top: calc(${headerHeight} + ${az.spacing["100"]});
    }

    body {
      padding-top: ${headerHeight};
    }
  }
`;
var brandHeaderButtonStyles = unsafeCSS(`
  :host {
    display: flex;
  }

  :host([hidden]) {
    display: none;
  }

  button,
  a {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: ${az.spacing["025"]};
    min-width: 60px;
    min-height: ${headerHeight};
    margin: 0;
    padding: ${az.spacing["050"]} 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: ${az.color.fg.white};
    font: inherit;
    text-decoration: none;
    cursor: pointer;
    transition-property: color, background-color, outline-color;
    transition-duration: 150ms;
    transition-timing-function: cubic-bezier(0.42, 0, 0.58, 1);
  }

  button:focus-visible,
  a:focus-visible {${focusRing}
  }

  /* An SVG with fill="currentColor", a sprite or an icon font glyph: 24px square, the label's color. */
  ::slotted([slot="icon"]) {
    display: block;
    flex: none;
    width: 24px;
    height: 24px;
    color: inherit;
  }

  .label {
    color: ${az.color.fg.white};
    font-size: 10px;
    line-height: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    button,
    a {
      transition: none;
    }
  }
`);

// src/az-brand-header.ts
var WORDMARK = "https://cdn.digital.arizona.edu/logos/v1.0.0/ua_wordmark_line_logo_white_rgb.min.svg";
var PANEL_DURATION_MS = 300;
var homeIcon = svg`<path d="M240-200h133.85v-201.54q0-15.36 10.39-25.76 10.4-10.39 25.76-10.39h140q15.36 0 25.76 10.39 10.39 10.4 10.39 25.76V-200H720v-353.85q0-3.07-1.35-5.57-1.34-2.5-3.65-4.43L487.31-735q-3.08-2.69-7.31-2.69-4.23 0-7.31 2.69L245-563.85q-2.31 1.93-3.65 4.43-1.35 2.5-1.35 5.57V-200Zm-60 0v-353.85q0-17.17 7.68-32.53 7.69-15.37 21.24-25.31l227.7-171.54q18.95-14.46 43.32-14.46t43.44 14.46l227.7 171.54q13.55 9.94 21.24 25.31 7.68 15.36 7.68 32.53V-200q0 24.54-17.73 42.27Q744.54-140 720-140H562.31q-15.37 0-25.76-10.4-10.4-10.39-10.4-25.76v-201.53h-92.3v201.53q0 15.37-10.4 25.76-10.39 10.4-25.76 10.4H240q-24.54 0-42.27-17.73Q180-175.46 180-200Zm300-269.23Z"/>`;
var closeIcon = svg`<path d="M480-437.85 277.08-234.92q-8.31 8.3-20.89 8.5-12.57.19-21.27-8.5-8.69-8.7-8.69-21.08 0-12.38 8.69-21.08L437.85-480 234.92-682.92q-8.3-8.31-8.5-20.89-.19-12.57 8.5-21.27 8.7-8.69 21.08-8.69 12.38 0 21.08 8.69L480-522.15l202.92-202.93q8.31-8.3 20.89-8.5 12.57-.19 21.27 8.5 8.69 8.7 8.69 21.08 0 12.38-8.69 21.08L522.15-480l202.93 202.92q8.3 8.31 8.5 20.89.19 12.57-8.5 21.27-8.7 8.69-21.08 8.69-12.38 0-21.08-8.69L480-437.85Z"/>`;
var icon = (path) => html`<svg slot="icon" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">${path}</svg>`;
var pageSheet;
var fixedHeaders = /* @__PURE__ */ new Set();
function updatePageStyles() {
  pageSheet ??= new CSSStyleSheet();
  pageSheet.replaceSync(fixedOnMobilePageStyles);
  const others = document.adoptedStyleSheets.filter((sheet) => sheet !== pageSheet);
  document.adoptedStyleSheets = fixedHeaders.size ? [...others, pageSheet] : others;
}
var AzBrandHeader = class extends LitElement {
  // layout.css's container, which the page's stylesheets can't reach in here.
  static styles = [unsafeCSS2(layout_styles_default), brandHeaderStyles];
  static properties = {
    color: { reflect: true },
    fixedOnMobile: { type: Boolean, reflect: true, attribute: "fixed-on-mobile" },
    homeHref: { attribute: "home-href" },
    panelLabel: { attribute: "panel-label" },
    open: { type: Boolean, reflect: true }
  };
  #large = typeof matchMedia === "function" ? matchMedia(fromLg) : void 0;
  #closing;
  // The field the header button that opened the panel names, if any.
  #focusTarget;
  constructor() {
    super();
    this.fixedOnMobile = false;
    this.homeHref = "/";
    this.panelLabel = "Menu";
    this.open = false;
  }
  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("click", this.#onClick);
    this.#large?.addEventListener("change", this.#onResize);
    this.#updateFixed();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener("click", this.#onClick);
    this.#large?.removeEventListener("change", this.#onResize);
    if (fixedHeaders.delete(this)) updatePageStyles();
    this.#unlockScroll();
  }
  /** Opens the off-canvas panel. */
  showPanel() {
    this.open = true;
  }
  /** Closes the off-canvas panel. */
  hidePanel() {
    this.open = false;
    this.#focusTarget = void 0;
  }
  updated(changed) {
    if (changed.has("fixedOnMobile")) this.#updateFixed();
    if (changed.has("open")) this.#updatePanel(changed.get("open") === void 0);
  }
  #updateFixed() {
    const had = fixedHeaders.has(this);
    if (this.fixedOnMobile && this.isConnected) fixedHeaders.add(this);
    else fixedHeaders.delete(this);
    if (had !== fixedHeaders.has(this)) updatePageStyles();
  }
  get #dialog() {
    return this.renderRoot.querySelector("dialog");
  }
  get #headerButtons() {
    return [...this.children].filter((child) => child instanceof AzBrandHeaderButton);
  }
  #updatePanel(first) {
    const dialog = this.#dialog;
    for (const button of this.#headerButtons) button.expanded = this.open;
    if (!dialog || first) return;
    clearTimeout(this.#closing);
    if (this.open) {
      if (!dialog.open) dialog.showModal();
      this.#focusField();
      document.documentElement.style.overflow = "hidden";
      dialog.getBoundingClientRect();
      dialog.classList.add("shown");
    } else {
      dialog.classList.remove("shown");
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.#closing = setTimeout(() => {
        dialog.close();
        this.#unlockScroll();
      }, reduced ? 0 : PANEL_DURATION_MS);
    }
  }
  // Opening focuses the Home button; a header button's focus-target names a
  // field in the panel, such as a search field, to focus instead.
  #focusField() {
    const id = this.#focusTarget;
    const field = id ? this.querySelector(`[slot="panel"] #${CSS.escape(id)}, #${CSS.escape(id)}[slot="panel"]`) : null;
    field?.focus();
  }
  #unlockScroll() {
    document.documentElement.style.removeProperty("overflow");
  }
  // A header button opens the panel.
  #onClick = (event) => {
    const button = event.composedPath().find((target) => target instanceof AzBrandHeaderButton);
    if (button && this.#headerButtons.includes(button)) {
      this.#focusTarget = button.focusTarget;
      this.showPanel();
    }
  };
  // The panel only shows below 992px.
  #onResize = () => {
    if (this.#large?.matches) this.hidePanel();
  };
  #onCancel = (event) => {
    event.preventDefault();
    this.hidePanel();
  };
  #onSlotChange = () => {
    for (const button of this.#headerButtons) button.expanded = this.open;
  };
  render() {
    return html`<div class="header">
      <div class="az-container content">
        <a class="logo" href="https://www.arizona.edu" title="The University of Arizona homepage">
          <img alt="The University of Arizona Wordmark Line Logo White" src=${WORDMARK} fetchpriority="high">
        </a>
        <div class="buttons"><slot @slotchange=${this.#onSlotChange}></slot></div>
      </div>
      <dialog class="panel" aria-label=${this.panelLabel} @cancel=${this.#onCancel}>
        <div class="backdrop" @click=${() => this.hidePanel()}></div>
        <div class="sheet">
          <div class="sheet-header">
            <az-brand-header-button href=${this.homeHref} label="Home">${icon(homeIcon)}</az-brand-header-button>
            <az-brand-header-button label="Close" @click=${() => this.hidePanel()}>${icon(closeIcon)}</az-brand-header-button>
          </div>
          <slot name="panel"></slot>
        </div>
      </dialog>
    </div>`;
  }
};
var AzBrandHeaderButton = class extends LitElement {
  static styles = brandHeaderButtonStyles;
  // Focusing the element focuses its button.
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    label: {},
    href: {},
    focusTarget: { attribute: "focus-target" },
    expanded: { attribute: false }
  };
  render() {
    const content = html`<slot name="icon"></slot><span class="label">${this.label}</span>`;
    if (this.href) return html`<a href=${this.href}>${content}</a>`;
    return html`<button
      type="button"
      aria-haspopup=${this.expanded === void 0 ? nothing : "dialog"}
      aria-expanded=${this.expanded === void 0 ? nothing : String(this.expanded)}
    >${content}</button>`;
  }
};
function defineAzBrandHeader() {
  if (!customElements.get("az-brand-header-button")) customElements.define("az-brand-header-button", AzBrandHeaderButton);
  if (!customElements.get("az-brand-header")) customElements.define("az-brand-header", AzBrandHeader);
}

// src/az-button.ts
import { html as html2, LitElement as LitElement2 } from "lit";

// src/az-button.styles.ts
import { unsafeCSS as unsafeCSS3 } from "lit";
var bg = az.color.bg.button;
var fg = az.color.fg;
var brand = az.color.brand;
var colors = {
  red: { fill: bg.red, border: bg.red, label: fg.white, hover: bg.redHover, hoverLabel: fg.white, active: bg.redActive, activeLabel: fg.white, ring: brand.bougainvillea },
  "outline-red": { fill: "transparent", border: fg.red, label: fg.red, hover: bg.redHover, hoverLabel: fg.white, active: bg.redActive, activeLabel: fg.white, ring: brand.bougainvillea },
  blue: { fill: bg.blue, border: bg.blue, label: fg.white, hover: bg.blueHover, hoverLabel: fg.white, active: bg.blueActive, activeLabel: fg.white, ring: brand.blue },
  "outline-blue": { fill: "transparent", border: fg.blue, label: fg.blue, hover: bg.blueHover, hoverLabel: fg.white, active: bg.blueActive, activeLabel: fg.white, ring: brand.blue },
  rain: { fill: bg.rain, border: bg.rain, label: fg.blue, hover: bg.rainHover, hoverLabel: fg.tinta, active: bg.rainActive, activeLabel: fg.tinta, ring: brand.rain },
  "outline-rain": { fill: "transparent", border: bg.rain, label: fg.rain, hover: bg.rainHover, hoverLabel: fg.tinta, active: bg.rainActive, activeLabel: fg.tinta, ring: brand.white },
  "white-text-red": { fill: bg.white, border: bg.white, label: fg.red, hover: bg.whiteHover, hoverLabel: fg.red, active: bg.whiteActive, activeLabel: fg.red, ring: brand.white },
  "white-text-blue": { fill: bg.white, border: bg.white, label: fg.blue, hover: bg.whiteHover, hoverLabel: fg.blue, active: bg.whiteActive, activeLabel: fg.blue, ring: brand.white },
  "outline-white": { fill: "transparent", border: fg.white, label: fg.white, hover: bg.whiteHover, hoverLabel: brand.gray["800"], active: bg.whiteActive, activeLabel: brand.gray["800"], ring: brand.white }
};
var declarations = (color) => `
    --fill: ${color.fill};
    --border: ${color.border};
    --label: ${color.label};
    --hover-fill: ${color.hover};
    --hover-label: ${color.hoverLabel};
    --active-fill: ${color.active};
    --active-label: ${color.activeLabel};
    --ring: ${color.ring};`;
var buttonStyles = unsafeCSS3(`
  :host {
    display: inline-block;
  }

  :host([hidden]) {
    display: none;
  }

  .button {${declarations(colors.red)}
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    margin: 0;
    padding: 9px 28px;
    border: 2px solid var(--border);
    border-radius: 256px;
    background-color: var(--fill);
    color: var(--label);
    font-family: proxima-nova-condensed, "Proxima Nova Condensed", proxima-nova, calibri, sans-serif;
    font-size: 18px;
    font-weight: ${az.fontWeight.bold};
    line-height: calc(1em * ${az.lineHeight["133"]});
    letter-spacing: 0.14px;
    text-align: center;
    text-decoration: none;
    cursor: pointer;
    transition-property: color, background-color, border-color;
    transition-duration: 150ms;
    transition-timing-function: cubic-bezier(0.42, 0, 0.58, 1);
  }

  .button:hover,
  .button:focus-visible {
    background-color: var(--hover-fill);
    border-color: var(--hover-fill);
    color: var(--hover-label);
  }

  .button:focus-visible {
    outline: ${az.focusRing.width.md} solid var(--ring);
    outline-offset: 2px;
  }

  .button:active {
    background-color: var(--active-fill);
    border-color: var(--active-fill);
    color: var(--active-label);
  }

  :host([size="small"]) .button {
    padding: 3px 11px;
    font-size: 16px;
    line-height: calc(1em * ${az.lineHeight["120"]});
  }

  :host([size="large"]) .button {
    padding: 12px 34px;
    font-size: 22px;
    line-height: calc(1em * ${az.lineHeight["120"]});
    letter-spacing: 0.18px;
  }
${Object.entries(colors).map(([name, color]) => `
  :host([color="${name}"]) .button {${declarations(color)}
  }
`).join("")}
  @media (prefers-reduced-motion: reduce) {
    .button {
      transition: none;
    }
  }
`);

// src/az-button.ts
var AzButton = class extends LitElement2 {
  static styles = buttonStyles;
  // Focusing the element focuses its button.
  static shadowRootOptions = { ...LitElement2.shadowRootOptions, delegatesFocus: true };
  // Reflected, so setting a property sets the attribute the styles select on.
  static properties = {
    color: { reflect: true },
    size: { reflect: true },
    href: {}
  };
  render() {
    if (this.href) return html2`<a class="button" href=${this.href}><slot></slot></a>`;
    return html2`<button class="button" type="button"><slot></slot></button>`;
  }
};
function defineAzButton() {
  if (!customElements.get("az-button")) customElements.define("az-button", AzButton);
}

// src/escapeHtml.ts
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// src/markup.ts
function renderAzButton({ label, color, size, href }) {
  const attributes = [
    color && ` color="${escapeHtml(color)}"`,
    size && ` size="${escapeHtml(size)}"`,
    href && ` href="${escapeHtml(href)}"`
  ].filter(Boolean).join("");
  return `<az-button${attributes}>${escapeHtml(label)}</az-button>`;
}
var icons = {
  search: "M380.77-335.39q-102.46 0-173.54-71.07-71.07-71.08-71.07-173.54t71.07-173.54q71.08-71.07 173.54-71.07t173.54 71.07q71.07 71.08 71.07 173.54 0 42.85-14.38 81.85-14.39 39-38.39 67.84l230.16 230.16q8.31 8.3 8.5 20.88.19 12.58-8.5 21.27t-21.08 8.69q-12.38 0-21.07-8.69L530.46-388.16q-30 24.77-69 38.77-39 14-80.69 14Zm0-59.99q77.31 0 130.96-53.66 53.66-53.65 53.66-130.96t-53.66-130.96q-53.65-53.66-130.96-53.66t-130.96 53.66Q196.15-657.31 196.15-580t53.66 130.96q53.65 53.66 130.96 53.66Z",
  menu: "M170-254.62q-12.75 0-21.37-8.63-8.63-8.62-8.63-21.38 0-12.75 8.63-21.37 8.62-8.61 21.37-8.61h620q12.75 0 21.37 8.62 8.63 8.63 8.63 21.39 0 12.75-8.63 21.37-8.62 8.61-21.37 8.61H170ZM170-450q-12.75 0-21.37-8.63-8.63-8.63-8.63-21.38 0-12.76 8.63-21.37Q157.25-510 170-510h620q12.75 0 21.37 8.63 8.63 8.63 8.63 21.38 0 12.76-8.63 21.37Q802.75-450 790-450H170Zm0-195.39q-12.75 0-21.37-8.62-8.63-8.63-8.63-21.39 0-12.75 8.63-21.37 8.62-8.61 21.37-8.61h620q12.75 0 21.37 8.63 8.63 8.62 8.63 21.38 0 12.75-8.63 21.37-8.62 8.61-21.37 8.61H170Z"
};
var headerButton = (icon2, label) => `
  <az-brand-header-button label="${escapeHtml(label)}">
    <svg slot="icon" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="${icons[icon2]}"/></svg>
  </az-brand-header-button>`;
function renderAzBrandHeader({ variant, headerButtons = false, fixedOnMobile = true, homeHref } = {}) {
  const attributes = [
    variant && variant !== "blue" && ` color="${escapeHtml(variant)}"`,
    fixedOnMobile && " fixed-on-mobile",
    headerButtons && homeHref && ` home-href="${escapeHtml(homeHref)}"`
  ].filter(Boolean).join("");
  const buttons = headerButtons ? `${headerButton("search", "Search")}${headerButton("menu", "Menu")}
` : "";
  return `<az-brand-header${attributes}>${buttons}</az-brand-header>`;
}

// src/index.ts
function defineAll() {
  defineAzBrandHeader();
  defineAzButton();
}
if (typeof customElements !== "undefined") defineAll();
export {
  AzBrandHeader,
  AzBrandHeaderButton,
  AzButton,
  defineAll,
  defineAzBrandHeader,
  defineAzButton,
  renderAzBrandHeader,
  renderAzButton
};
