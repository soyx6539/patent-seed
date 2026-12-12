import { ExternalLink, Plus, Search, Trash2, Loader2, Wand2 } from 'lucide-react';
import { useState } from 'react';
import type { PriorArtRow, Project } from '@/types';
import { generateKiprisQueries, type AiConfig } from '@/lib/ai';
import { AI_PROVIDER_LABELS } from '@/lib/storage';

interface Props {
  project: Project;
  aiConfig: AiConfig;
  onChange: (patch: Partial<Project>) => void;
}

export default function KiprisStep({ project, aiConfig, onChange }: Props) {
  const [loading, setLoading] = useState(false);
  const [newQuery, setNewQuery] = useState('');
  const [error, setError] = useState('');

  const generate = async () => {
    if (!aiConfig.apiKey) {
      setError(`검색식 자동 생성은 ${AI_PROVIDER_LABELS[aiConfig.provider]} API 키가 있을 때 사용할 수 있습니다. 설정에서 키를 등록해 주세요.`);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await generateKiprisQueries(aiConfig, project.memo);
      const queries = res.text
        .split('\n')
        .map((l) => l.replace(/^[-*\d.\s]+/, '').trim())
        .filter((l) => l.length > 2);
      if (queries.length === 0) {
        setError('검색식을 만들지 못했습니다. 기존 검색식은 변경하지 않았습니다.');
        return;
      }
      onChange({ kiprisQueries: queries });
    } catch (e) {
      setError(`검색식 생성 실패: ${e instanceof Error ? e.message : '알 수 없는 오류'}`);
    } finally {
      setLoading(false);
    }
  };

  const kiprisUrl = (q: string) =>
    `https://www.kipris.or.kr/khome/servasst/robasst/cpyrhtFullSearch.do?searchKeyword=${encodeURIComponent(q)}`;

  const addQuery = () => {
    if (!newQuery.trim()) return;
    onChange({ kiprisQueries: [...project.kiprisQueries, newQuery.trim()] });
    setNewQuery('');
  };

  const updatePriorArt = (id: string, patch: Partial<PriorArtRow>) => {
    onChange({
      priorArt: project.priorArt.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <Search className="h-5 w-5 text-emerald-600" />
            KIPRIS 검색식
          </h2>
          <button
            onClick={() => void generate()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
            검색식 자동 생성
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          연산자: <code className="rounded bg-slate-100 px-1">word*</code> 절단 ·{' '}
          <code className="rounded bg-slate-100 px-1">+</code> 동일필드 AND ·{' '}
          <code className="rounded bg-slate-100 px-1">AND/OR/NOT</code> 조합
        </p>

        {error && (
          <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
            {error}
          </p>
        )}
        <ul className="mt-3 space-y-2">
          {project.kiprisQueries.map((q, i) => (
            <li key={i} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <code className="flex-1 text-xs text-slate-800">{q}</code>
              <a
                href={kiprisUrl(q)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-700"
              >
                <ExternalLink className="h-3 w-3" /> KIPRIS
              </a>
              <button
                onClick={() =>
                  onChange({ kiprisQueries: project.kiprisQueries.filter((_, x) => x !== i) })
                }
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-rose-600"
                aria-label="검색식 삭제"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-3 flex gap-2">
          <input
            value={newQuery}
            onChange={(e) => setNewQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addQuery()}
            placeholder="검색식 직접 추가 (예: 도시락* AND 한손)"
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            onClick={addQuery}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" /> 추가
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-slate-900">차별화 요약표</h3>
          <button
            onClick={() =>
              onChange({
                priorArt: [
                  ...project.priorArt,
                  {
                    id: crypto.randomUUID(),
                    name: '',
                    similarity: '',
                    difference: '',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" /> 유사 선행기술 추가
          </button>
        </div>

        {project.priorArt.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            KIPRIS에서 찾은 유사한 선행기술을 추가하고, 어떤 점이 다른지 정리해 보세요.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-xs font-semibold text-slate-500">
                  <th className="border border-slate-200 px-3 py-2">선행기술</th>
                  <th className="border border-slate-200 px-3 py-2">비슷한 점</th>
                  <th className="border border-slate-200 px-3 py-2">다른 점 (차별화)</th>
                  <th className="border border-slate-200 px-3 py-2 w-10" aria-label="삭제" />
                </tr>
              </thead>
              <tbody>
                {project.priorArt.map((row) => (
                  <tr key={row.id}>
                    <td className="border border-slate-200 p-1 align-top">
                      <input
                        value={row.name}
                        onChange={(e) => updatePriorArt(row.id, { name: e.target.value })}
                        placeholder="예: 특허명/출원번호"
                        className="w-full min-w-[120px] bg-transparent p-1.5 text-xs focus:outline-none"
                      />
                    </td>
                    <td className="border border-slate-200 p-1 align-top">
                      <textarea
                        value={row.similarity}
                        onChange={(e) => updatePriorArt(row.id, { similarity: e.target.value })}
                        placeholder="비슷한 점"
                        rows={3}
                        className="w-full min-w-[140px] resize-y bg-transparent p-1.5 text-xs focus:outline-none"
                      />
                    </td>
                    <td className="border border-slate-200 p-1 align-top">
                      <textarea
                        value={row.difference}
                        onChange={(e) => updatePriorArt(row.id, { difference: e.target.value })}
                        placeholder="다른 점"
                        rows={3}
                        className="w-full min-w-[140px] resize-y bg-transparent p-1.5 text-xs focus:outline-none"
                      />
                    </td>
                    <td className="border border-slate-200 text-center align-middle">
                      <button
                        onClick={() =>
                          onChange({ priorArt: project.priorArt.filter((r) => r.id !== row.id) })
                        }
                        className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                        aria-label="행 삭제"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <textarea
          value={project.differentiationNote}
          onChange={(e) => onChange({ differentiationNote: e.target.value })}
          placeholder="종합 차별화 포인트 메모 (선택)"
          rows={2}
          className="mt-3 w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </section>
    </div>
  );
}
