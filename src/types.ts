export type ProjectStatus = '작성 중' | '제출 준비 완료' | '출원 완료';

export interface Sketch {
  id: string;
  label: string; // "도 1"
  name: string;
  dataUrl: string; // base64
}

export type InterviewCategory = '문제' | '구조' | '동작' | '실시예';

export interface InterviewQA {
  id: string;
  category: InterviewCategory;
  question: string;
  answer: string;
  skipped: boolean; // 건너뛰기 -> 추가 확인 필요
  simplified: boolean; // was broken down via "아직 모르겠어요"
}

export interface PriorArtRow {
  id: string;
  name: string;
  similarity: string;
  difference: string;
}

export interface Draft {
  title: string;
  summary: string;
  independentClaim: string;
  dependentClaims: string[]; // 종속항 2~3
  background: string;
  problem: string;
  solution: string;
  effect: string;
  embodiment: string;
  figureBrief: string;
}

export interface Filing {
  applicationNumber: string;
  applicationDate: string; // yyyy-MM-dd
  feePaid: boolean;
  examRequested?: boolean;
  completedSteps: Record<string, boolean>;
}

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  memo: string;
  sketches: Sketch[];
  interview: InterviewQA[];
  kiprisQueries: string[];
  priorArt: PriorArtRow[];
  differentiationNote: string;
  draft: Draft;
  filing: Filing;
}

export interface AppData {
  projects: Project[];
  activeProjectId: string | null;
}

export const EMPTY_DRAFT: Draft = {
  title: '',
  summary: '',
  independentClaim: '',
  dependentClaims: ['', ''],
  background: '',
  problem: '',
  solution: '',
  effect: '',
  embodiment: '',
  figureBrief: '',
};
