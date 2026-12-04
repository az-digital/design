/// <reference types="vite/client" />

import type { Preview } from '@storybook/react-vite';
import { ThemeDocsContainer } from './ThemeDocsContainer';
import { designContractAfterEach, designContractBeforeEach } from '../src/designContractTestSetup';
import tokensDocument from '@tokens/tokens.json';
import '@tokens/dist/tokens.css';
// Arizona Bootstrap compiled from its Sass source, with the patches in patches/.
import './arizona-bootstrap.scss';

/** One viewport per breakpoint, at its minimum width, read from the az.breakpoint tokens. Storybook's own device sizes are left out. */
const breakpointViewports = Object.fromEntries(
  Object.entries(tokensDocument.az.breakpoint).map(([name, token]) => [
    `az-${name}`,
    { name: `${name} (${token.$value})`, styles: { width: token.$value, height: '900px' }, type: 'desktop' as const },
  ]),
);

const preview: Preview = {
  beforeEach: designContractBeforeEach,
  afterEach: designContractAfterEach,
  parameters: {
    controls: {
      expanded: true,
    },
    // No story logs actions, and only stories with a play function have
    // interactions; those stories turn the Interactions tab back on.
    actions: { disable: true },
    interactions: { disable: true },
    viewport: {
      options: breakpointViewports,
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
