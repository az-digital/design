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
};

/** The underline-tabs contract's sizes. With none, it's large. */
export type UnderlineTabsSize = 'large' | 'small';

/** One tab in an `<az-underline-tabs>` row. */
export type UnderlineTab = {
  label: string;
  /** The tab whose panel is showing. One tab in a row is current. */
  current?: boolean;
  /** A tab that can't be chosen. It stays in the row so a screen reader reaches it. */
  disabled?: boolean;
  /** The id of the tab's panel, which the row shows when the tab is chosen. */
  panel?: string;
};

export type UnderlineTabsProps = {
  tabs: UnderlineTab[];
  /** Names the row for a screen reader, since a tab list has no visible label. */
  label?: string;
  /** The row's size at az.breakpoint.md (768px) and up. Below 768px every row is small. */
  size?: UnderlineTabsSize;
};
