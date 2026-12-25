export interface TechnologyMatch {
  id: string;
  name: string;
  source: string;
  version?: string;
}

export type CheckResult =
  | { url: string; technologies: TechnologyMatch[] }
  | { error: string };
