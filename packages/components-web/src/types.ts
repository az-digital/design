/** The button contract's colors (`packages/contracts/contracts/button.contract.json`). */
export type ButtonColor =
  | 'red'
  | 'outline-red'
  | 'blue'
  | 'outline-blue'
  | 'rain'
  | 'outline-rain'
  | 'white-text-red'
  | 'white-text-blue'
  | 'outline-white';

/** The button contract's sizes. With none, it's the default size. */
export type ButtonSize = 'small' | 'large';

export type ButtonProps = {
  label: string;
  color?: ButtonColor;
  size?: ButtonSize;
  /** Makes it a link that looks like the button, to this address. */
  href?: string;
};

export type CardProps = {
  title: string;
  /** Rich-text HTML for the body slot. The caller must sanitize it. */
  body: string;
  header?: string;
  footer?: string;
  /** The title's heading level, 2 to 6. 3 by default. */
  headingLevel?: number;
};

export type LinkCardProps = { title: string; text: string; link: string; headingLevel?: number };
export type IconCardProps = LinkCardProps & { icon: string };
export type ImageCardProps = LinkCardProps & { image: string; imageDescription?: string };
export type TitleOnImageCardProps = { image: string; imageDescription?: string; title: string; link: string; headingLevel?: number };
export type QuickLinksCardProps = { title: string; text: string; links: { label: string; link: string }[]; headingLevel?: number };
export type CallToActionCardProps = { title: string; text: string; button: string; buttonLink: string; headingLevel?: number };
