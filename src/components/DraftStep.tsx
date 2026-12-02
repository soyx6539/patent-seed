import { AlertTriangle, FileCheck2, FileDown, FileText, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import type { Draft, Project } from '@/types';
import { validateDraft } from '@/lib/validation';
import { downloadDoc, downloadMarkdown } from '@/lib/exporters';
import { generateDraft } from '@/lib/ai';

interface Props {
  project: Project;
  apiKey: string;
  onChange: (patch: Partial<Project>) => void;
}

export default function DraftStep({ project, apiKey, onChange }: Props) {
  const [loading, setLoading] = useState(false);
  const issues = validateDraft(project.draft, project.sketches);
  const draft = project.draft;

  const setDraft = (patch: Partial<Draft>) =>
    onChange({ draft: { ...draft, ...patch } });

  const autoGenerate = async () => {
    if (!apiKey) {
      alert('AI 초안 생성은 OpenAI API 키가 있을 때 사용할 수 있습니다. 설정에서 키를 등록해 주세요.');
      return;
    }
    setLoading(true);
    try {
      const res = await generateDraft(
        apiKey,
        project.memo,
        project.interview.map((i) => ({
          category: i.category,
          question: i.question,
          answer: i.answer,
          skipped: i.skipped,
        })),
        project.sketches.map((s) => s.label),
      );
      if (res.text) applyGeneratedDraft(res.text);
    } catch (e) {
      alert(`초안 생성 실패: ${e instanceof Error ? e.message : '알 수 없는 오류'}`);
    } finally {
      setLoading(false);
    }
  };

  const applyGeneratedDraft = (text: string) => {
    const pick = (header: string, nextHeaders: string[]): string => {
      const pattern = new RegExp(`##\\s*${header}\\s*\\n([\\s\\S]*?)(?=##\\s*(?:${nextHeaders.join('|')})|$)`, 'i');
      const m = text.match(pattern);
      return m ? m[1].trim() : '';
    };
    const claimsBlock = pick('청구범위', ['배경기술', '발명의 설명', '도면']);
    const claimLines = claimsBlock
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const independent =
      claimLines.find((l) => l.startsWith('1')) ?? claimLines[0] ?? '';
    const dependents = claimLines
      .filter((l) => l !== independent && /^(2|3)[.．)]/.test(l))
      .slice(0, 3);
    while (dependents.length < 2) dependents.push('');

    setDraft({
      title: pick('발명의 명칭', ['요약서', '청구범위']) || draft.title,
      summary: pick('요약서', ['청구범위', '배경기술', '발명의 설명']),
      independentClaim: independent,
      dependentClaims: [dependents[0] ?? '', dependents[1] ?? ''],
      background: pick('배경기술', ['해결과제', '해결수단', '효과']),
      problem: pick('해결과제', ['해결수단', '효과', '구체적 실시예']),
      solution: pick('해결수단', ['효과', '구체적 실시예', '도면']),
      effect: pick('효과', ['구체적 실시예', '도면']),
      embodiment: pick('구체적 실시예', ['도면의 간단한 설명', '도면']),
      figureBrief: pick('도면의 간단한 설명', ['발명의 명칭', '요약서']),
    });
  };

  const hasPendingConfirmation = project.interview.some((i) => i.skipped);

  return (
    <div className="space-y-5">
      {hasPendingConfirmation && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            인터뷰에서 건너뛴 항목이 <strong>{project.interview.filter((i) => i.skipped).length}개</strong> 있습니다.
            아래 "추가 확인 필요" 목록을 확인하고 채워 넣으세요.
          </p>
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <FileText className="h-5 w-5 text-emerald-600" />
            명세서 초안
          </h2>
          <button
            onClick={() => void autoGenerate()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            AI 초안 생성
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <Field label="발명의 명칭" value={draft.title} onChange={(v) => setDraft({ title: v })} />
          <Field label="요약서" value={draft.summary} onChange={(v) => setDraft({ summary: v })} rows={3} />

          <div>
            <Label>청구범위</Label>
            <Field
              label="독립항 1"
              value={draft.independentClaim}
              onChange={(v) => setDraft({ independentClaim: v })}
              rows={4}
              hideHeading
            />
            {draft.dependentClaims.map((c, i) => (
              <Field
                key={i}
                label={`종속항 ${i + 2}`}
                value={c}
                onChange={(v) => {
                  const next = [...draft.dependentClaims];
                  next[i] = v;
                  setDraft({ dependentClaims: next });
                }}
                rows={2}
                hideHeading
              />
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-xs font-bold text-slate-500">발명의 설명</p>
            <Field label="배경기술" value={draft.background} onChange={(v) => setDraft({ background: v })} rows={2} />
            <Field label="해결과제" value={draft.problem} onChange={(v) => setDraft({ problem: v })} rows={2} />
            <Field label="해결수단" value={draft.solution} onChange={(v) => setDraft({ solution: v })} rows={3} />
            <Field label="효과" value={draft.effect} onChange={(v) => setDraft({ effect: v })} rows={2} />
            <Field label="구체적 실시예" value={draft.embodiment} onChange={(v) => setDraft({ embodiment: v })} rows={3} />
          </div>

          <Field
            label="도면의 간단한 설명"
            value={draft.figureBrief}
            onChange={(v) => setDraft({ figureBrief: v })}
            rows={2}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="flex items-center gap-2 font-bold text-slate-900">
          {issues.length === 0 ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-500" />
          )}
          누락 검증 {issues.length === 0 ? '— 이상 없음' : `— ${issues.length}개 확인 필요`}
        </h3>
        {issues.length > 0 && (
          <ul className="mt-3 space-y-2">
            {issues.map((issue) => (
              <li
                key={issue.id}
                className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span>{issue.message}</span>
              </li>
            ))}
          </ul>
        )}

        {hasPendingConfirmation && (
          <div className="mt-4">
            <p className="text-xs font-bold text-slate-500">추가 확인 필요 항목</p>
            <ul className="mt-2 space-y-1.5">
              {project.interview
                .filter((i) => i.skipped)
                .map((i) => (
                  <li
                    key={i.id}
                    className="flex items-start justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800"
                  >
                    <span>{i.question}</span>
                    <button
                      onClick={() => {
                        const answer = window.prompt('답변 입력', i.answer);
                        if (answer !== null) {
                          onChange({
                            interview: project.interview.map((x) =>
                              x.id === i.id ? { ...x, answer, skipped: false } : x,
                            ),
                          });
                        }
                      }}
                      className="shrink-0 font-semibold text-emerald-700 hover:underline"
                    >
                      답변 입력
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="flex items-center gap-2 font-bold text-slate-900">
          <FileCheck2 className="h-5 w-5 text-emerald-600" />
          내보내기
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => downloadMarkdown(project)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <FileDown className="h-4 w-4" /> .md 다운로드
          </button>
          <button
            onClick={() => downloadDoc(project)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <FileDown className="h-4 w-4" /> .doc (Word) 다운로드
          </button>
        </div>
      </section>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-bold text-slate-500">{children}</p>;
}

function Field({
  label,
  value,
  onChange,
  rows = 1,
  hideHeading = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  hideHeading?: boolean;
}) {
  return (
    <div>
      {!hideHeading && <Label>{label}</Label>}
      {rows === 1 ? (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={label}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
        />
      ) : (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={label}
          rows={rows}
          className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
        />
      )}
    </div>
  );
}
