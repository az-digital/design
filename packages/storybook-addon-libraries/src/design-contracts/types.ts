import type {
  ContractRow,
  DesignContractTestResult,
  Target,
} from '@az-digital/design-contract-testing';
import type { DesignContractFixture, Library } from '../types';

export type ComponentContract = { variants: Record<string, string[]> };

export type DesignContractData = {
  contracts: Record<string, ComponentContract>;
  rows: ContractRow[];
};

export type DesignContractTestOptions = Pick<DesignContractFixture<unknown>, 'optionalParts' | 'skip'> & {
  implementation?: { name?: string; file?: string };
};

export type DesignContractComparator = (
  target: Target,
  component: string,
  options: string[],
  testOptions: DesignContractTestOptions,
) => Promise<DesignContractTestResult>;

/** One accessibility rule a rendered case breaks, and where. */
export type AccessibilityViolation = {
  id: string;
  impact: string | null;
  help: string;
  helpUrl: string;
  targets: string[];
};

/**
 * Checks one rendered case for accessibility, with the story's `a11y` parameter
 * (its axe `config` and `options`), and returns the rules it breaks.
 */
export type AccessibilityChecker = (element: HTMLElement, a11y: unknown) => Promise<AccessibilityViolation[]>;

export type DesignContractEngine = {
  compare: DesignContractComparator;
  describeCoverage: (result: DesignContractTestResult) => string;
  formatResult: (result: DesignContractTestResult) => string[];
  checkAccessibility?: AccessibilityChecker;
};

export type ComponentContractTestInput = {
  component: string;
  tags: readonly string[];
  container: HTMLElement;
  library: unknown;
  /** Test only this variant, such as `{ color: 'outline-white' }`, instead of every combination. */
  variant?: Record<string, string>;
  /** Also check each case's default state for accessibility, with the story's `a11y` parameter. */
  accessibility?: {
    a11y: unknown;
    /** The background a variant is meant for, such as a CSS color, so contrast is checked on it. */
    surface?: (variant: Record<string, string>) => string | undefined;
  };
};

export type PlannedLibraryTest =
  | {
      kind: 'test';
      library: Library;
      adapter: NonNullable<Library['adapter']>['components'][string];
      contract: ComponentContract;
    }
  | { kind: 'untested' | 'no-contract' | 'external'; library: Library };
