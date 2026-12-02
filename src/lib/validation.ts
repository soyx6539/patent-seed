import type { Draft, Sketch } from '@/types';

export interface ValidationIssue {
  id: string;
  field: 'draft' | 'figures';
  label: string;
  message: string;
}

export function validateDraft(draft: Draft, sketches: Sketch[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  const sections: { key: keyof Draft; label: string }[] = [
    { key: 'title', label: '발명의 명칭' },
    { key: 'summary', label: '요약서' },
    { key: 'independentClaim', label: '청구범위 (독립항)' },
    { key: 'background', label: '배경기술' },
    { key: 'problem', label: '해결과제' },
    { key: 'solution', label: '해결수단' },
    { key: 'effect', label: '효과' },
    { key: 'embodiment', label: '구체적 실시예' },
    { key: 'figureBrief', label: '도면의 간단한 설명' },
  ];

  for (const s of sections) {
    if (!String(draft[s.key]).trim()) {
      issues.push({
        id: `empty-${s.key}`,
        field: 'draft',
        label: s.label,
        message: `${s.label} 섹션이 비어 있습니다.`,
      });
    }
  }

  const body = [
    draft.summary,
    draft.independentClaim,
    ...draft.dependentClaims,
    draft.background,
    draft.problem,
    draft.solution,
    draft.effect,
    draft.embodiment,
    draft.figureBrief,
  ].join('\n');

  const figureRefs = new Set<string>();
  for (const m of body.matchAll(/도\s*(\d{1,2})/g)) {
    figureRefs.add(m[1]);
  }
  const uploaded = new Set(
    sketches.map((s) => {
      const m = s.label.match(/(\d{1,2})/);
      return m ? m[1] : '';
    }).filter(Boolean),
  );
  for (const n of figureRefs) {
    if (!uploaded.has(n)) {
      issues.push({
        id: `figure-${n}`,
        field: 'figures',
        label: `도 ${n}`,
        message: `본문에서 "도 ${n}"을(를) 참조하지만 업로드된 스케치에 없습니다.`,
      });
    }
  }

  return issues;
}
