import type { Project } from '@/types';
import { getDeadlines, type Deadline } from '@/lib/exporters';
import { daysUntil } from '@/lib/dates';

export const STEP_LABELS = ['메모 & 스케치','작은 질문 인터뷰','선행기술 체크','명세서 초안','셀프 출원 & 스케줄러'];

/** Heuristic completion per step, derived from existing data (no schema change). */
export function stepCompletion(p: Project): boolean[] {
  const answered = p.interview.filter((q) => q.answer.trim() && !q.skipped).length;
  const draftFilled = [p.draft.title,p.draft.summary,p.draft.independentClaim,p.draft.solution].filter((s)=>s.trim()).length;
  return [
    p.memo.trim().length >= 10 || p.sketches.length > 0,
    answered >= 3,
    p.kiprisQueries.some((q)=>q.trim()) || p.priorArt.length > 0 || p.differentiationNote.trim().length > 0,
    draftFilled >= 3,
    p.status === '출원 완료' || Boolean(p.filing.applicationDate && p.filing.feePaid),
  ];
}
export function progressPercent(p: Project): number {
  const done = stepCompletion(p).filter(Boolean).length;
  return Math.round((done / STEP_LABELS.length) * 100);
}
export function nextStepIndex(p: Project): number {
  const i = stepCompletion(p).findIndex((d)=>!d);
  return i === -1 ? STEP_LABELS.length - 1 : i;
}
export interface NearestDeadline { project: Project; deadline: Deadline; days: number; }
export function nearestDeadline(projects: Project[]): NearestDeadline | null {
  let best: NearestDeadline | null = null;
  for (const project of projects) {
    for (const deadline of getDeadlines(project.filing)) {
      if (deadline.completed || deadline.informational) continue;
      const days = daysUntil(deadline.date);
      if (days === null) continue;
      if (!best || days < best.days) best = { project, deadline, days };
    }
  }
  return best;
}
