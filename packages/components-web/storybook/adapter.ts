// Storybook adapter: how @az-digital/storybook-addon-libraries draws this
// library's components. The markup it shows is exactly what it renders.
import type { DesignContractTest, LibraryAdapter } from '@az-digital/storybook-addon-libraries';
import { defineAzButton } from '../src/az-button';
import { defineAzCallToActionCard } from '../src/az-call-to-action-card';
import { defineAzCard } from '../src/az-card';
import { defineAzLinkCards } from '../src/az-link-card';
import { defineAzQuickLinksCard } from '../src/az-quick-links-card';
import { defineAzTitleOnImageCard } from '../src/az-title-on-image-card';
import {
  renderAzButton,
  renderAzCallToActionCard,
  renderAzCard,
  renderAzIconCard,
  renderAzImageCard,
  renderAzLinkCard,
  renderAzQuickLinksCard,
  renderAzTitleOnImageCard,
} from '../src/markup';
import type {
  ButtonProps,
  CallToActionCardProps,
  CardProps,
  IconCardProps,
  ImageCardProps,
  LinkCardProps,
  QuickLinksCardProps,
  TitleOnImageCardProps,
} from '../src/types';
import { buttonTest, cardTest, photo } from './designContractTests';

const link = { title: 'Future Students', text: 'Learn more about the university.', link: '#details' };
const body = { root: '.card', body: '.body', title: '.title', text: '.text' };
const titleLink = { focus: '.title a' };

// A component the adapter draws: it registers its elements, then returns its markup.
function component<P>(define: () => void, markup: (props: P) => string, designContractTest?: DesignContractTest<P>) {
  return {
    render: (props: P) => {
      define();
      return markup(props);
    },
    source: markup,
    ...(designContractTest ? { designContractTest } : {}),
  };
}

export default {
  components: {
    button: {
      render: (props: ButtonProps) => {
        defineAzButton();
        return renderAzButton(props);
      },
      source: (props: ButtonProps) => renderAzButton(props),
      designContractTest: buttonTest,
    },
    card: component<CardProps>(defineAzCard, renderAzCard, cardTest<CardProps>(
      [
        { name: 'without header or footer', props: () => ({ title: 'Office Hours', body: '<p>Visit us.</p><p>Learn more.</p>' }), optionalParts: ['header-footer'] },
        { name: 'with header and footer', props: () => ({ title: 'Office Hours', body: '<p>Visit us.</p><p>Learn more.</p>', header: 'Hours', footer: 'Contact us' }) },
      ],
      { root: '.card', body: '.body', title: '.title', 'header-footer': '.header' },
      { slotted: { text: 'p' } },
    )),
    'link-card': component<LinkCardProps>(defineAzLinkCards, renderAzLinkCard, cardTest<LinkCardProps>([{ name: 'card', props: () => link }], body, titleLink)),
    'icon-card': component<IconCardProps>(defineAzLinkCards, renderAzIconCard, cardTest<IconCardProps>(
      [{ name: 'card', props: () => ({ ...link, icon: 'person_raised_hand' }) }],
      { ...body, icon: '.icon' },
      titleLink,
    )),
    'image-card': component<ImageCardProps>(defineAzLinkCards, renderAzImageCard, cardTest<ImageCardProps>(
      [{ name: 'card', props: () => ({ ...link, image: photo(600, 360) }) }],
      { ...body, image: '.image' },
      titleLink,
    )),
    'title-on-image-card': component<TitleOnImageCardProps>(defineAzTitleOnImageCard, renderAzTitleOnImageCard, cardTest<TitleOnImageCardProps>(
      [{ name: 'card', props: () => ({ title: link.title, link: link.link, image: photo(600, 600) }) }],
      { root: '.card', image: '.image', title: '.title' },
      titleLink,
    )),
    'quick-links-card': component<QuickLinksCardProps>(defineAzQuickLinksCard, renderAzQuickLinksCard, cardTest<QuickLinksCardProps>(
      [{ name: 'card', props: () => ({ title: 'Academic Resources', text: 'Find support.', links: [
        { label: 'Advisor', link: '#advisor' },
        { label: 'Courses', link: '#courses' },
        { label: 'Registrar', link: '#registrar' },
      ] }) }],
      { ...body, link: '.link' },
    )),
    'call-to-action-card': component<CallToActionCardProps>(defineAzCallToActionCard, renderAzCallToActionCard, cardTest<CallToActionCardProps>(
      [{ name: 'card', props: () => ({ title: 'Updates', text: 'Find out more.', button: 'Subscribe', buttonLink: '#subscribe' }) }],
      { ...body, action: '.action' },
    )),
  },
} satisfies LibraryAdapter;
