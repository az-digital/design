import type { Meta, StoryObj } from '@storybook/react-vite';

const defaultHeadings = `<h1>Visiting campus</h1>
<h2>Getting here</h2>
<h3>Parking</h3>
<h4>Visitor garages</h4>
<h5>Second Street Garage</h5>
<h6>Weekend hours</h6>`;

const headingClasses = `<h1>Plan your visit</h1>
<p class="h2">Your day at a glance</p>
<p>Allow extra time to explore the campus on foot.</p>`;

const headingModes = `<h1>Stories from Arizona</h1>

<section class="az-headings-serif">
  <h2>Life in the Sonoran Desert</h2>
  <p>Body copy stays sans serif.</p>
</section>

<h2 class="az-headings-serif">A single serif heading</h2>`;

const meta = {
  title: 'Primary/Foundations/Typography',
  parameters: {
    docs: { codePanel: true, source: { language: 'html' } },
    controls: { disable: true },
    actions: { disable: true },
    interactions: { disable: true },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function typographyStory(code: string): Story {
  return {
    // Render the same static HTML that the Code panel shows.
    render: () => <div className="sb-unstyled" dangerouslySetInnerHTML={{ __html: code }} />,
    parameters: { docs: { source: { code } } },
  };
}

export const DefaultHeadings = typographyStory(defaultHeadings);

export const HeadingClasses = typographyStory(headingClasses);

export const HeadingModes = typographyStory(headingModes);
