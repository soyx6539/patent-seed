import type { Project } from '@/types';
import { addDays, addMonths, addYears, toISODate } from '@/lib/dates';
import { downloadBlob } from '@/lib/storage';

export interface Deadline {
  key: string;
  label: string;
  date: string;
  description: string;
  warn?: string;
  completed?: boolean;
  /** Informational milestone (e.g. publication), not an action deadline. */
  informational?: boolean;
}

export function getDeadlines(filing: Project['filing']): Deadline[] {
  const d = filing.applicationDate;
  if (!d) return [];
  return [
    {
      key: 'fee',
      label: '출원료 납부 기한',
      date: addDays(d, 1),
      description: '출원일 다음 날까지 납부해야 하는 기한입니다.',
      completed: filing.feePaid,
    },
    {
      key: 'open',
      label: '18개월 출원공개 예정일',
      date: addMonths(d, 18),
      description: '출원일로부터 18개월 후 공개 예정입니다. 행동 기한이 아니라 일정 안내입니다.',
      informational: true,
    },
    {
      key: 'exam',
      label: '3년 심사청구 마감일',
      date: addYears(d, 3),
      description: '출원일로부터 3년 안에 심사청구해야 합니다. 미청구 시 취하 간주될 수 있습니다.',
      warn: '미청구 시 취하 간주',
      completed: Boolean(filing.examRequested),
    },
  ];
}

function escapeIcs(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function icsDate(iso: string): string {
  return iso.replace(/-/g, '');
}

export function buildIcs(project: Project): string {
  const now = new Date();
  const stamp = `${toISODate(now).replace(/-/g, '')}T${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}00`;
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PatentSeed//Self Filing Scheduler//KO',
    'CALSCALE:GREGORIAN',
  ];
  getDeadlines(project.filing).forEach((dl) => {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${project.id}-${dl.key}@patentseed`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(dl.date)}`,
      `DTEND;VALUE=DATE:${icsDate(addDays(dl.date, 1))}`,
      `SUMMARY:${escapeIcs(`[특허] ${project.name} - ${dl.label}`)}`,
      `DESCRIPTION:${escapeIcs(`${dl.description}${dl.warn ? ` (${dl.warn})` : ''} | 앱 계산값이므로 특허로에서 최종 기한을 확인하세요. 주말·공휴일 보정은 반영되지 않았습니다. | 출원번호: ${project.filing.applicationNumber || '미등록'}`)}`,
      'BEGIN:VALARM',
      'TRIGGER:-P7D',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcs(dl.label)}`,
      'END:VALARM',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadIcs(project: Project): void {
  downloadBlob(new Blob([buildIcs(project)], { type: 'text/calendar;charset=utf-8' }), `${project.name}_특허기한.ics`);
}

export function buildMarkdown(p: Project): string {
  const d = p.draft;
  const deps = d.dependentClaims
    .map((c) => c.trim())
    .filter(Boolean)
    .join('\n\n');
  return [
    `# ${d.title || p.name}`,
    '',
    '## 요약서',
    d.summary,
    '',
    '## 청구범위',
    d.independentClaim,
    '',
    deps,
    '',
    '## 발명의 설명',
    '### 배경기술',
    d.background,
    '',
    '### 해결과제',
    d.problem,
    '',
    '### 해결수단',
    d.solution,
    '',
    '### 효과',
    d.effect,
    '',
    '### 구체적 실시예',
    d.embodiment,
    '',
    '## 도면의 간단한 설명',
    d.figureBrief,
    '',
    '---',
    '',
    ...p.sketches.map((s) => `### ${s.label} (${s.name})\n![${s.label}](${s.dataUrl})\n`),
  ].join('\n');
}

export function downloadMarkdown(p: Project): void {
  downloadBlob(
    new Blob([buildMarkdown(p)], { type: 'text/markdown;charset=utf-8' }),
    `${p.draft.title || p.name}_명세서초안.md`,
  );
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');
}

export function buildDocHtml(p: Project): string {
  const d = p.draft;
  const sec = (h: string, body: string) =>
    body.trim()
      ? `<h2>${h}</h2><p>${escapeHtml(body)}</p>`
      : '';
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${escapeHtml(d.title || p.name)}</title>
<style>body{font-family:'Malgun Gothic',sans-serif;font-size:11pt;line-height:1.6}h1{font-size:18pt}h2{font-size:14pt;border-bottom:1px solid #333}</style>
</head><body>
<h1>${escapeHtml(d.title || p.name)}</h1>
${sec('요약서', d.summary)}
${sec('청구범위', `${d.independentClaim}\n${d.dependentClaims.filter((c) => c.trim()).join('\n')}`)}
${sec('발명의 설명 - 배경기술', d.background)}
${sec('발명의 설명 - 해결과제', d.problem)}
${sec('발명의 설명 - 해결수단', d.solution)}
${sec('발명의 설명 - 효과', d.effect)}
${sec('발명의 설명 - 구체적 실시예', d.embodiment)}
${sec('도면의 간단한 설명', d.figureBrief)}
${p.sketches.map((s) => `<h3>${escapeHtml(s.label)} (${escapeHtml(s.name)})</h3>`).join('')}
</body></html>`;
}

export function downloadDoc(p: Project): void {
  downloadBlob(
    new Blob(['\ufeff' + buildDocHtml(p)], { type: 'application/msword;charset=utf-8' }),
    `${p.draft.title || p.name}_명세서초안.doc`,
  );
}
