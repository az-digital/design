/// <reference types="vite/client" />

import type { Preview } from '@storybook/react-vite';
import { ThemeDocsContainer } from './ThemeDocsContainer';
import tokensDocument from '@tokens/tokens.json';
import '@tokens/dist/tokens.css';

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
              'Color',
              '*',
            ],
            'Foundations',
            [
              'Overview',
              'Terminology',
              'Typography',
              'Accessibility',
              [
                '*',
              ],
              'Content Design',
              [
                '*',
              ],
              'Interaction',
              [
                '*',
              ],
              'Layout',
              [
                'Overview',
                'Breakpoints',
                'Grid',
                'Spacing',
                '*',
              ],
              'Usability',
              [
                '*',
              ],
              '*',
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
              ],
              'Inputs',
              [
                '*',
              ],
              'Indicators',
              [
                '*',
              ],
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
              [
                '*',
              ],
              '*',
            ],
            'Tokens',
            [
              'Overview',
              'Using in Figma',
              'Using in Code',
              'Naming',
              'Contributing',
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
