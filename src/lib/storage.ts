import type { AppData, Project } from '@/types';
import { EMPTY_DRAFT } from '@/types';
import { todayISO } from '@/lib/dates';

const STORAGE_KEY = 'patentseed:data:v1';
const API_KEY_STORAGE = 'patentseed:openai-key';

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
      '본 발명은 뚜껑을 여는 동작만으로 반찬 칸이 자동으로 벌어지는 도시락통에 관한 것으로, 힘이 약은 사용자도 한 손으로 손쉽게 개폐할 수 있도록 한다.',
    independentClaim:
      '1. 상부에 개폐 가능한 뚜껑과, 내부에 구획된 복수의 수납 칸을 포함하는 도시락통에 있어서,\n상기 뚜껑이 개방되는 동작에 연동하여 적어도 하나의 수납 칸이 경사 안내면을 따라 자동으로 벌어지는 것을 특징으로 하는 도시락통.',
    dependentClaims: [
      '2. 제1항에 있어서, 상기 경사 안내면은 수납 칸의 측면에 형성되고, 뚜껑의 개방 각도에 비례하여 칸이 기울어지는 것을 특징으로 하는 도시락통.',
      '3. 제1항에 있어서, 상기 수납 칸 사이에 비점푸성 개스킷이 구비되어 음식물이 칸 사이로 흐르지 않도록 한 것을 특징으로 하는 도시락통.',
    ],
    background:
      '종래의 도시락통은 뚜껑 잠금장치를 두 손으로 눌러야 열리는 경우가 많아, 힘이 약은 사용자나 아동이 혼자 열기 어렵다.',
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

function emptyData(): AppData {
  const sample = sampleProject();
  return { projects: [sample], activeProjectId: sample.id };
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData();
    const parsed = JSON.parse(raw) as AppData;
    if (!parsed.projects || parsed.projects.length === 0) return emptyData();
    return parsed;
  } catch {
    return emptyData();
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('localStorage 저장 실패 (용량 초과 가능)', e);
  }
}

export function exportBackup(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  downloadBlob(blob, `patentseed-백업-${todayISO()}.json`);
}

export function importBackup(json: string): AppData {
  const parsed = JSON.parse(json) as AppData;
  if (!parsed.projects || !Array.isArray(parsed.projects)) {
    throw new Error('올바른 백업 파일이 아닙니다.');
  }
  const current = loadData();
  const existingIds = new Set(current.projects.map((p) => p.id));
  const merged = [
    ...current.projects,
    ...parsed.projects.filter((p) => !existingIds.has(p.id)),
  ];
  const data: AppData = {
    projects: merged,
    activeProjectId: parsed.activeProjectId ?? current.activeProjectId,
  };
  saveData(data);
  return data;
}

export function resetToSample(): AppData {
  const data = emptyData();
  saveData(data);
  return data;
}

export function getApiKey(): string {
  return localStorage.getItem(API_KEY_STORAGE) ?? '';
}

export function setApiKey(key: string): void {
  if (key.trim()) {
    localStorage.setItem(API_KEY_STORAGE, key.trim());
  } else {
    localStorage.removeItem(API_KEY_STORAGE);
  }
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
