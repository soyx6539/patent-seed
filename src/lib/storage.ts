import type { AppData, Draft, Filing, InterviewCategory, Project, ProjectStatus } from '@/types';
import { EMPTY_DRAFT } from '@/types';
import { todayISO } from '@/lib/dates';

const STORAGE_KEY = 'patentseed:data:v1';
const API_KEY_STORAGE = 'patentseed:openai-key';
const GEMINI_KEY_STORAGE = 'patentseed:gemini-key';
const AI_PROVIDER_STORAGE = 'patentseed:ai-provider';
const OPENAI_MODEL_STORAGE = 'patentseed:openai-model';
const GEMINI_MODEL_STORAGE = 'patentseed:gemini-model';

export type AiProvider = 'openai' | 'gemini';

export interface AiConfig {
  provider: AiProvider;
  apiKey: string;
  model: string;
}

export const AI_PROVIDER_LABELS: Record<AiProvider, string> = {
  openai: 'OpenAI',
  gemini: 'Gemini',
};

export const DEFAULT_AI_MODELS: Record<AiProvider, string> = {
  openai: 'gpt-4o-mini',
  gemini: 'gemini-2.5-flash',
};

export function createProject(name: string): Project {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name,
    status: '작성 중',
    createdAt: now,
    updatedAt: now,
    memo: '',
    sketches: [],
    interview: [],
    kiprisQueries: [],
    priorArt: [],
    differentiationNote: '',
    draft: { ...EMPTY_DRAFT, title: name },
    filing: {
      applicationNumber: '',
      applicationDate: '',
      feePaid: false,
      examRequested: false,
      completedSteps: {},
    },
  };
}

export function sampleProject(): Project {
  const p = createProject('한 손으로 여는 도시락통');
  p.memo =
    '한 손으로 뚜껑을 여는 순간 반찬 칸이 자동으로 벌어지는 도시락통을 만들고 싶어요. 아이 혼자 점심시간에도 쉽게 열 수 있게요.';
  p.sketches = [
    {
      id: crypto.randomUUID(),
      label: '도 1',
      name: '(샘플) 전체 외관 스케치.png',
      dataUrl:
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260"><rect width="400" height="260" fill="#f0f9ff"/><rect x="90" y="70" width="220" height="130" rx="14" fill="#bae6fd" stroke="#0284c7" stroke-width="3"/><line x1="90" y1="120" x2="310" y2="120" stroke="#0284c7" stroke-width="3"/><line x1="200" y1="120" x2="200" y2="200" stroke="#0284c7" stroke-width="3"/><text x="150" y="105" font-size="18" fill="#0c4a6e" text-anchor="middle">뚜껑(눌러서 여닫기)</text><text x="145" y="165" font-size="16" fill="#0c4a6e" text-anchor="middle">밥 칸</text><text x="255" y="165" font-size="16" fill="#0c4a6e" text-anchor="middle">반찬 칸</text><text x="330" y="40" font-size="14" fill="#0369a1">도 1</text></svg>`,
        ),
    },
    {
      id: crypto.randomUUID(),
      label: '도 2',
      name: '(샘플) 열림 동작 단면.png',
      dataUrl:
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260"><rect width="400" height="260" fill="#f0fdf4"/><path d="M70 190 L180 90 L200 190 Z" fill="#bbf7d0" stroke="#16a34a" stroke-width="3"/><circle cx="210" cy="140" r="16" fill="#86efac" stroke="#16a34a" stroke-width="3"/><line x1="210" y1="60" x2="210" y2="220" stroke="#16a34a" stroke-width="2" stroke-dasharray="6 4"/><text x="120" y="230" font-size="15" fill="#14532d" text-anchor="middle">경사 안내면</text><text x="260" y="90" font-size="15" fill="#14532d">히지 구슬</text><text x="330" y="40" font-size="14" fill="#166534">도 2</text></svg>`,
        ),
    },
  ];
  p.interview = [
    {
      id: crypto.randomUUID(),
      category: '문제',
      question: '지금 쓰는 도시락통에서 가장 불편한 점은 무엇인가요?',
      answer:
        '두 손으로 버튼을 눌러야 열리고, 아이는 힘이 약해서 못 열어요.',
      skipped: false,
      simplified: false,
    },
    {
      id: crypto.randomUUID(),
      category: '구조',
      question: '뚜껑이 열릴 때 반찬 칸이 벌어지는 부분을 어떻게 연결하나요?',
      answer: '',
      skipped: true,
      simplified: false,
    },
  ];
  p.kiprisQueries = [
    '도시락통 AND (한손 OR 원터치)',
    '도시락통 + 뚜껑 + 자동개폐',
    '랩* AND 용기 AND 경사*',
  ];
  p.priorArt = [
    {
      id: crypto.randomUUID(),
      name: '원터치 잠금 도시락통 (샘플)',
      similarity: '버튼을 눌러 뚜껑을 여는 원터치 개폐 구조',
      difference: '본 발명은 뚜껑을 여는 동작만으로 반찬 칸이 함께 벌어지는 연동 구조를 추가로 포함',
    },
  ];
  p.draft = {
    title: '한 손으로 여는 도시락통',
    summary:
      '본 발명은 뚜껑을 여는 동작만으로 반찬 칸이 자동으로 벌어지는 도시락통에 관한 것으로, 힘이 약한 사용자도 한 손으로 손쉽게 개폐할 수 있도록 한다.',
    independentClaim:
      '1. 상부에 개폐 가능한 뚜껑과, 내부에 구획된 복수의 수납 칸을 포함하는 도시락통에 있어서,\n상기 뚜껑이 개방되는 동작에 연동하여 적어도 하나의 수납 칸이 경사 안내면을 따라 자동으로 벌어지는 것을 특징으로 하는 도시락통.',
    dependentClaims: [
      '2. 제1항에 있어서, 상기 경사 안내면은 수납 칸의 측면에 형성되고, 뚜껑의 개방 각도에 비례하여 칸이 기울어지는 것을 특징으로 하는 도시락통.',
      '3. 제1항에 있어서, 상기 수납 칸 사이에 비점푸성 개스킷이 구비되어 음식물이 칸 사이로 흐르지 않도록 한 것을 특징으로 하는 도시락통.',
    ],
    background:
      '종래의 도시락통은 뚜껑 잠금장치를 두 손으로 눌러야 열리는 경우가 많아, 힘이 약한 사용자나 아동이 혼자 열기 어렵다.',
    problem:
      '두 손을 사용해야 하는 종래 구조로 인해 한 손 사용자나 아동이 도시락통을 열기 어렵다는 문제가 있다.',
    solution:
      '뚜껑 개방 동작에 경사 안내면을 통해 수납 칸이 연동되어 벌어지도록 하여, 한 손의 동작만으로 개폐가 완료되도록 한다.',
    effect:
      '한 손으로 즉시 개폐 가능하여 접근성이 높아지고, 칸 분리가 유지되어 음식물 간 섞임을 방지할 수 있다.',
    embodiment:
      '실시예로, 뚜껑을 앞으로 젖히면 뚜껑 후단에 연결된 링크가 반찬 칸의 경사 안내면을 밀어 올려 칸이 약 15도 기울어지며 벌어진다. (도 1, 도 2 참조)',
    figureBrief:
      '도 1은 본 발명에 따른 도시락통의 전체 외관을 보여주고, 도 2는 뚜껑 개방 시 칸이 벌어지는 동작을 단면으로 보여준다.',
  };
  return p;
}

const PROJECT_STATUSES: ProjectStatus[] = ['작성 중', '제출 준비 완료', '출원 완료'];
const INTERVIEW_CATEGORIES: InterviewCategory[] = ['문제', '구조', '동작', '실시예'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}
function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}
function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
function asId(value: unknown): string {
  return typeof value === 'string' && value.trim() ? value : crypto.randomUUID();
}

function normalizeDraft(raw: unknown, title: string): Draft {
  const d = isRecord(raw) ? raw : {};
  const dependentClaims = asArray(d.dependentClaims).filter(
    (claim): claim is string => typeof claim === 'string',
  );
  return {
    title: asString(d.title, title),
    summary: asString(d.summary),
    independentClaim: asString(d.independentClaim),
    dependentClaims: dependentClaims.length > 0 ? dependentClaims : ['', ''],
    background: asString(d.background),
    problem: asString(d.problem),
    solution: asString(d.solution),
    effect: asString(d.effect),
    embodiment: asString(d.embodiment),
    figureBrief: asString(d.figureBrief),
  };
}

function normalizeFiling(raw: unknown): Filing {
  const f = isRecord(raw) ? raw : {};
  const completedSteps: Record<string, boolean> = {};
  if (isRecord(f.completedSteps)) {
    for (const [key, value] of Object.entries(f.completedSteps)) {
      if (typeof value === 'boolean') completedSteps[key] = value;
    }
  }
  return {
    applicationNumber: asString(f.applicationNumber),
    applicationDate: asString(f.applicationDate),
    feePaid: asBoolean(f.feePaid),
    examRequested: asBoolean(f.examRequested),
    completedSteps,
  };
}

/** Salvage a project from current or older/partial backup data. */
export function normalizeProject(raw: unknown): Project | null {
  if (!isRecord(raw)) return null;
  const now = new Date().toISOString();
  const name = asString(raw.name, '제목 없는 프로젝트').trim() || '제목 없는 프로젝트';
  const status = PROJECT_STATUSES.includes(raw.status as ProjectStatus)
    ? (raw.status as ProjectStatus)
    : '작성 중';
  return {
    id: asId(raw.id),
    name,
    status,
    createdAt: asString(raw.createdAt, now),
    updatedAt: asString(raw.updatedAt, asString(raw.createdAt, now)),
    memo: asString(raw.memo),
    sketches: asArray(raw.sketches).flatMap((item, index) => {
      if (!isRecord(item) || typeof item.dataUrl !== 'string' || !item.dataUrl) return [];
      return [{
        id: asId(item.id),
        label: asString(item.label, `도 ${index + 1}`),
        name: asString(item.name, `스케치 ${index + 1}`),
        dataUrl: item.dataUrl,
      }];
    }),
    interview: asArray(raw.interview).flatMap((item) => {
      if (!isRecord(item) || typeof item.question !== 'string') return [];
      const category = INTERVIEW_CATEGORIES.includes(item.category as InterviewCategory)
        ? (item.category as InterviewCategory)
        : '문제';
      return [{
        id: asId(item.id),
        category,
        question: item.question,
        answer: asString(item.answer),
        skipped: asBoolean(item.skipped),
        simplified: asBoolean(item.simplified),
      }];
    }),
    kiprisQueries: asArray(raw.kiprisQueries).filter(
      (query): query is string => typeof query === 'string',
    ),
    priorArt: asArray(raw.priorArt).flatMap((item) => {
      if (!isRecord(item)) return [];
      return [{
        id: asId(item.id),
        name: asString(item.name),
        similarity: asString(item.similarity),
        difference: asString(item.difference),
      }];
    }),
    differentiationNote: asString(raw.differentiationNote),
    draft: normalizeDraft(raw.draft, name),
    filing: normalizeFiling(raw.filing),
  };
}

export function normalizeAppData(raw: unknown): AppData | null {
  if (!isRecord(raw) || !Array.isArray(raw.projects)) return null;
  const seen = new Set<string>();
  const projects = raw.projects.flatMap((item) => {
    const project = normalizeProject(item);
    if (!project) return [];
    // A duplicated id would make project selection and updates ambiguous.
    while (seen.has(project.id)) project.id = crypto.randomUUID();
    seen.add(project.id);
    return [project];
  });
  // An explicitly empty list is an intentional state (the user deleted
  // every project), not corruption: keep it empty instead of reseeding
  // the sample project on the next load. A non-empty list where every
  // entry is invalid is still treated as corrupt (null).
  if (projects.length === 0) {
    return raw.projects.length === 0 ? { projects: [], activeProjectId: null } : null;
  }
  const activeProjectId =
    typeof raw.activeProjectId === 'string' && seen.has(raw.activeProjectId)
      ? raw.activeProjectId
      : projects[0].id;
  return { projects, activeProjectId };
}


function emptyData(): AppData {
  const sample = sampleProject();
  return { projects: [sample], activeProjectId: sample.id };
}

function preserveCorruptPayload(raw: string): void {
  // Keep the unreadable payload available for manual recovery instead of
  // letting the first autosave silently replace it with sample data. A
  // different later corruption goes to a timestamped key so it never
  // overwrites the first preserved payload.
  try {
    const backupKey = `${STORAGE_KEY}:corrupt-backup`;
    const existing = localStorage.getItem(backupKey);
    if (existing === raw) return;
    const key = existing ? `${backupKey}:${new Date().toISOString()}` : backupKey;
    localStorage.setItem(key, raw);
  } catch {
    // The sample fallback is still safer than crashing on startup.
  }
}

export function loadData(): AppData {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData();
    const normalized = normalizeAppData(JSON.parse(raw) as unknown);
    if (normalized) return normalized;
    preserveCorruptPayload(raw);
    return emptyData();
  } catch {
    // JSON.parse failures land here too; preserve the raw string verbatim
    // before App's autosave can overwrite it with sample data.
    if (raw) preserveCorruptPayload(raw);
    return emptyData();
  }
}

export function saveData(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('localStorage 저장 실패 (용량 초과 가능)', e);
    return false;
  }
}

// Some embedded/preview contexts block localStorage access entirely
// (getItem itself throws). Reads fall back to defaults and writes are
// best-effort there; project data save failure is surfaced by saveData.
function safeGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function safeSet(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* surfaced elsewhere */ }
}
function safeRemove(key: string): void {
  try { localStorage.removeItem(key); } catch { /* ignore */ }
}

export function downloadRawBackup(): void {
  const raw =
    safeGet(STORAGE_KEY) ??
    safeGet(`${STORAGE_KEY}:corrupt-backup`) ??
    '{}';
  downloadBlob(
    new Blob([raw], { type: 'application/json' }),
    `patentseed-원본백업-${todayISO()}.json`,
  );
}

export function clearStoredData(): void {
  safeRemove(STORAGE_KEY);
}

export function exportBackup(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  downloadBlob(blob, `patentseed-백업-${todayISO()}.json`);
}

export function importBackup(json: string): AppData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json) as unknown;
  } catch {
    throw new Error('올바른 백업 파일이 아닙니다.');
  }
  const imported = normalizeAppData(parsed);
  if (!imported || imported.projects.length === 0) {
    throw new Error('가져올 프로젝트가 없는 백업 파일입니다.');
  }
  const current = loadData();
  const existingIds = new Set(current.projects.map((p) => p.id));
  const additions = imported.projects.filter((p) => !existingIds.has(p.id));
  const data: AppData = {
    projects: [...current.projects, ...additions],
    activeProjectId:
      imported.activeProjectId && additions.some((p) => p.id === imported.activeProjectId)
        ? imported.activeProjectId
        : current.activeProjectId,
  };
  // Validate the merged result and only report success after it is stored.
  const normalized = normalizeAppData(data);
  if (!normalized || !saveData(normalized)) {
    throw new Error('백업을 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.');
  }
  return normalized;
}

export function resetToSample(): AppData {
  const data = emptyData();
  saveData(data);
  return data;
}

export function getAiProvider(): AiProvider {
  return safeGet(AI_PROVIDER_STORAGE) === 'gemini' ? 'gemini' : 'openai';
}

export function setAiProvider(provider: AiProvider): void {
  safeSet(AI_PROVIDER_STORAGE, provider);
}

export function getProviderApiKey(provider: AiProvider): string {
  return safeGet(provider === 'gemini' ? GEMINI_KEY_STORAGE : API_KEY_STORAGE) ?? '';
}

export function setProviderApiKey(provider: AiProvider, key: string): void {
  const storageKey = provider === 'gemini' ? GEMINI_KEY_STORAGE : API_KEY_STORAGE;
  if (key.trim()) {
    safeSet(storageKey, key.trim());
  } else {
    safeRemove(storageKey);
  }
}

export function getProviderModel(provider: AiProvider): string {
  const storageKey = provider === 'gemini' ? GEMINI_MODEL_STORAGE : OPENAI_MODEL_STORAGE;
  return safeGet(storageKey)?.trim() || DEFAULT_AI_MODELS[provider];
}

export function setProviderModel(provider: AiProvider, model: string): void {
  const storageKey = provider === 'gemini' ? GEMINI_MODEL_STORAGE : OPENAI_MODEL_STORAGE;
  const trimmed = model.trim();
  if (trimmed && trimmed !== DEFAULT_AI_MODELS[provider]) {
    safeSet(storageKey, trimmed);
  } else {
    safeRemove(storageKey);
  }
}

export function getAiConfig(): AiConfig {
  const provider = getAiProvider();
  return { provider, apiKey: getProviderApiKey(provider), model: getProviderModel(provider) };
}

export function getApiKey(): string {
  return getProviderApiKey('openai');
}

export function setApiKey(key: string): void {
  setProviderApiKey('openai', key);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
