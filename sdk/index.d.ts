export type Answer = 'supported' | 'partial' | 'unsupported' | 'no_hardware' |
  'info' | 'not_documented' | 'conflicting';

export interface Device {
  id: string;
  name: string;
  maker: string;
  kind: 'display glasses' | 'camera glasses';
  checked: string;
  homepage?: string;
  docs?: string;
  versions?: Record<string, string>;
  note?: string;
}

export interface Question {
  id: string;
  group: string;
  label: string;
  question: string;
  need?: string;
  asked?: string[];
}

export interface Fact {
  quote: string;
  source: string;
  source_updated?: string;
}

export interface Capability {
  deviceId: string;
  questionId: string;
  checked: string;
  answer: Answer;
  summary: string;
  facts?: Fact[];
  how?: string;
  inferred?: string[];
  unread?: string[];
  not_found?: { what: string; searched: string[] }[];
  conflicts?: { topic: string; a: Fact; b: Fact; note?: string }[];
  recheck_after?: string;
  tested?: { by: string; date: string; firmware?: string; result?: string; proof: string };
}

export interface Comparison {
  id: string;
  name: string;
  verdict: 'yes' | 'partly' | 'no';
  blocked: string[];
  limited: string[];
  unclear: string[];
}

export interface Metadata {
  schemaVersion: 2;
  generated: string;
  sourceCheck: { checked: string | null; total?: number; failures?: number };
  attribution: string;
}

export function getMetadata(): Metadata;
export function listDevices(): Device[];
export function listQuestions(): Question[];
export function getCapability(deviceId: string, questionId: string): Capability;
export function compareDevices(requirements: readonly string[]): Comparison[];

export interface Recommendation extends Comparison {
  checked: string;
  supported: number;
  evidence: {
    questionId: string;
    answer: Answer;
    summary: string;
    sources: string[];
    tested: boolean;
  }[];
}

export interface Shortlist {
  requirements: string[];
  exact: number;
  uncertain: number;
  excluded: number;
  matches: Recommendation[];
}

export function recommendDevices(requirements: readonly string[], limit?: number): Shortlist;
