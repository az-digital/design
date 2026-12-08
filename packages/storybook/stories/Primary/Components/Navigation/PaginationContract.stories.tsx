import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { renderPagination } from '@az-digital/components-html';
import { Pagination as ReactPagination } from '@az-digital/components-react-bootstrap';
import { checkContract } from '../contractCheck';

// Checks each library's pagination against the pagination contract. It's a
// test, so it stays out of the sidebar and the docs.
const meta = {
  title: 'Primary/Components/Navigation/Pagination contract checks',
  tags: ['!dev', '!autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function required(root: Element, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Missing ${selector} in contract check`);
  return element;
}

// Page 5 of 20 has every kind of item: First, Prev, page numbers, the current
// page, ellipses, Next and Last.
const props = { currentPage: 5, totalPages: 20 };

// Where Arizona Bootstrap's .page-link:hover rule takes its text color from.
const hover = { 'item.label color': 'var(--bs-pagination-hover-color)' };

// Only the end items round their corners: the first its left ones, the last its right ones.
const LEFT_CORNERS = ['border-top-left-radius', 'border-bottom-left-radius'];
const RIGHT_CORNERS = ['border-top-right-radius', 'border-bottom-right-radius'];

export const Pagination: Story = {
  render: () => (
    <div>
      <div data-library="html" dangerouslySetInnerHTML={{ __html: renderPagination({ ...props, hrefTemplate: '#page-{page}' }) }} />
      <div data-library="react links">
        <ReactPagination {...props} hrefTemplate="#page-{page}" />
      </div>
      <div data-library="react buttons">
        <ReactPagination {...props} onPageChange={() => {}} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const cases = canvasElement.querySelectorAll<HTMLElement>('[data-library]');
    await expect(cases).toHaveLength(3);
    for (const wrapper of cases) {
      // The list, where Arizona Bootstrap sets the --bs-pagination-* variables.
      const root = required(wrapper, '.pagination');
      const links = [...root.querySelectorAll<HTMLElement>('.page-link')];
      const first = links[0];
      const last = links[links.length - 1];
      const current = required(root, '.active .page-link');
      const caption = required(wrapper, 'nav > p');
      const library = wrapper.dataset.library;

      await expect(
        checkContract(
          {
            parts: { root, item: first, 'item.label': first, 'current-item': current, 'current-item.label': current, caption },
            focus: first,
            hover,
            sides: { 'item border.radius': LEFT_CORNERS },
          },
          'pagination',
        ),
        `${library}: first item, current item and caption`,
      ).toEqual([]);

      await expect(
        checkContract({ parts: { root, item: last }, focus: last, hover, sides: { 'item border.radius': RIGHT_CORNERS } }, 'pagination'),
        `${library}: last item`,
      ).toEqual([]);

      // Items between the ends are joined square: none of their corners is rounded.
      const square = links.slice(1, -1).flatMap((link) => {
        const style = getComputedStyle(link);
        return [...LEFT_CORNERS, ...RIGHT_CORNERS]
          .filter((corner) => style.getPropertyValue(corner) !== '0px')
          .map((corner) => `${link.textContent}: ${corner} is ${style.getPropertyValue(corner)}`);
      });
      await expect(square, `${library}: middle items`).toEqual([]);
    }
  },
};
