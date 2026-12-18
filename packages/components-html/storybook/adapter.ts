// Storybook adapter: how @az-digital/storybook-addon-libraries draws this
// library's components. The markup it shows is exactly what each render function returns.
import type { LibraryAdapter } from '@az-digital/storybook-addon-libraries';
import {
  renderArizonaHeader,
  renderButton,
  renderCallToActionCard,
  renderCard,
  renderIconCard,
  renderImageCard,
  renderLinkCard,
  renderQuickLinksCard,
  renderUnderlineTabs,
  renderTitleOnImageCard,
  type ArizonaHeaderProps,
  type ButtonProps,
  type CallToActionCardProps,
  type CardProps,
  type IconCardProps,
  type ImageCardProps,
  type LinkCardProps,
  type QuickLinksCardProps,
  type UnderlineTabsProps,
  type TitleOnImageCardProps,
} from '../src';

export default {
  components: {
    'brand-header': {
      render: (props: ArizonaHeaderProps) => renderArizonaHeader(props),
      source: (props: ArizonaHeaderProps) => renderArizonaHeader(props),
    },
    button: {
      render: (props: ButtonProps) => renderButton(props),
      source: (props: ButtonProps) => renderButton(props),
    },
    card: {
      render: (props: CardProps) => renderCard(props),
      source: (props: CardProps) => renderCard(props),
    },
    'call-to-action-card': {
      render: (props: CallToActionCardProps) => renderCallToActionCard(props),
      source: (props: CallToActionCardProps) => renderCallToActionCard(props),
    },
    'icon-card': {
      render: (props: IconCardProps) => renderIconCard(props),
      source: (props: IconCardProps) => renderIconCard(props),
    },
    'image-card': {
      render: (props: ImageCardProps) => renderImageCard(props),
      source: (props: ImageCardProps) => renderImageCard(props),
    },
    'link-card': {
      render: (props: LinkCardProps) => renderLinkCard(props),
      source: (props: LinkCardProps) => renderLinkCard(props),
    },
    'quick-links-card': {
      render: (props: QuickLinksCardProps) => renderQuickLinksCard(props),
      source: (props: QuickLinksCardProps) => renderQuickLinksCard(props),
    },
    'underline-tabs': {
      // The tab plugin handles clicks on its own, but only listens for the
      // arrow keys on tabs it has set up: on a site that's at page load,
      // which comes before Storybook draws the story, so it's done here.
      // Imported here rather than at the top: the bundle reaches for
      // `document` as it loads, and the library tests import this file in Node.
      render: (props: UnderlineTabsProps, container: HTMLElement) => {
        container.innerHTML = renderUnderlineTabs(props);
        let disposed = false;
        let tabs: { dispose(): void }[] = [];
        void import('arizona-bootstrap/dist/js/arizona-bootstrap.bundle.js').then(({ default: { Tab } }) => {
          if (disposed) return;
          tabs = [...container.querySelectorAll('[data-bs-toggle="tab"]')].map((tab) => Tab.getOrCreateInstance(tab));
        });
        return () => {
          disposed = true;
          tabs.forEach((tab) => tab.dispose());
        };
      },
      source: (props: UnderlineTabsProps) => renderUnderlineTabs(props),
    },
    'title-on-image-card': {
      render: (props: TitleOnImageCardProps) => renderTitleOnImageCard(props),
      source: (props: TitleOnImageCardProps) => renderTitleOnImageCard(props),
    },
  },
} satisfies LibraryAdapter;
