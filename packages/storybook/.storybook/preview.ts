/// <reference types="vite/client" />

import type { Preview } from '@storybook/react-vite';
import { ThemeDocsContainer } from './ThemeDocsContainer';
import tokensDocument from '@tokens/tokens.json';
import '@tokens/dist/tokens.css';
// Arizona Bootstrap compiled from its Sass source, with the patches in patches/.
import './arizona-bootstrap.scss';
// Its JavaScript bundle, the one a site loads, for interactive components such as tabs.
// Not the ESM build: v5.3.1's throws on load, calling fixModalAriaHidden by a name it renamed.
import 'arizona-bootstrap/dist/js/arizona-bootstrap.bundle.js';

/** One viewport per breakpoint, at its minimum width, read from the az.breakpoint tokens. Storybook's own device sizes are left out. */
const breakpointViewports = Object.fromEntries(
  Object.entries(tokensDocument.az.breakpoint).map(([name, token]) => [
    `az-${name}`,
    { name: `${name} (${token.$value})`, styles: { width: token.$value, height: '900px' }, type: 'desktop' as const },
  ]),
);

const preview: Preview = {
  parameters: {
    controls: {
      expanded: true,
    },
    viewport: {
      options: breakpointViewports,
    },
    a11y: {
      // Violations fail the story, so `npm run test:storybook` and CI fail too.
      // Never lower this here: a story with a known component defect sets
      // `a11y: { test: 'todo' }` on itself, with its reason, owner, linked issue and
      // removal criteria. See Primary/Components/Accessibility testing.
      test: 'error',
      options: {
        // WCAG 2.0, 2.1 and 2.2 A and AA success criteria that axe can test, plus
        // its best practices. Experimental and AAA rules stay off. axe's `region`
        // rule is also off, because the addon turns it off for isolated components.
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
        },
      },
    },
    options: {
      storySort: {
        // Keep entries on separate lines so additions to different groups can merge cleanly.
        order: [
          'Primary',
          [
            'Overview',
            'Brand',
            [
              'Overview',
              '*',
            ],
            'Foundations',
            [
              'Overview',
              'Terminology',
              'Typography',
              '*',
              'Layout',
              [
                'Overview',
                'Breakpoints',
                'Grid',
                'Spacing',
              ],
              'Tokens',
              [
                'How to Use',
                'Naming',
                'Contributing',
              ],
              'Usability',
            ],
            'Components',
            [
              'Overview',
              'Contributing',
              'Accessibility testing',
              'Buttons',
              [
                'Docs',
                'Button',
                'Icon buttons',
                'Segmented Control',
              ],
              'Containers',
              [
                'Docs',
                'Accordions',
                'Cards',
                [
                  'Docs',
                  'Card',
                  'Link Card',
                  'Icon Card',
                  'Image Card',
                  'Title on Image Card',
                  'Quick Links Card',
                  'Call to Action Card',
                ],
                'Table',
                'Tabs',
                [
                  'Docs',
                  'Underline Tabs',
                ],
              ],
              'Inputs',
              '*',
              'Indicators',
              '*',
              'Navigation',
              [
                'Docs',
                'Arizona Header',
                'Breadcrumbs',
                'Link',
                'Pagination',
                'Side Nav',
                'Slide Panel',
                'Top nav',
              ],
              'Popups',
              '*',
              '*',
            ],
            '*',
          ],
          'Bear Down 100',
        ],
      },
    },
    docs: {
      container: ThemeDocsContainer,
    },
  },
};

export default preview;
