import { useEffect, useState } from 'react';
import { CalendarClock, Download, KeyRound, Play, Plus, Trash2, Upload, AlertTriangle } from 'lucide-react';
import type { AppData, Project } from '@/types';
import StatusBadge from '@/components/StatusBadge';
import DeleteProjectsModal from '@/components/DeleteProjectsModal';
import { STEP_LABELS, nearestDeadline, nextStepIndex, progressPercent, stepCompletion } from '@/lib/progress';
import { ddayLabel, formatKDate } from '@/lib/dates';
import { exportBackup, importBackup } from '@/lib/storage';

interface Props {
  data: AppData;
  activeProject: Project | null;
  demoMode: boolean;
  onSelectProject: (id: string) => void;
  onCreateProject: (name: string) => void;
  onContinue: (project: Project, step: number) => void;
  onOpenScheduler: (project: Project) => void;
  onOpenApiKey: () => void;
  onImportData: () => void;
  onOpenHelp: () => void;
  onDeleteProjects: (ids: string[]) => void;
}

export default function Dashboard({ data, activeProject, demoMode, onSelectProject, onCreateProject, onContinue, onOpenScheduler, onOpenApiKey, onImportData, onOpenHelp, onDeleteProjects }: Props) {
  const [newName, setNewName] = useState('');
  const [message, setMessage] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pendingDelete, setPendingDelete] = useState<Project[] | null>(null);
  useEffect(() => {
    setSelectedIds((ids) => ids.filter((id) => data.projects.some((p) => p.id === id)));
  }, [data.projects]);
  const toggleSelected = (id: string, checked: boolean) =>
    setSelectedIds((ids) => checked ? [...new Set([...ids, id])] : ids.filter((x) => x !== id));
  const allSelected = data.projects.length > 0 && selectedIds.length === data.projects.length;
  const confirmDelete = () => {
    if (!pendingDelete?.length) return;
    const ids = pendingDelete.map((p) => p.id);
    onDeleteProjects(ids);
    setSelectedIds((cur) => cur.filter((id) => !ids.includes(id)));
    setMessage(ids.length >= data.projects.length
      ? `프로젝트 ${ids.length}개를 모두 삭제했어요. 내 프로젝트가 비어 있어요.`
      : `프로젝트 ${ids.length}개를 삭제했어요.`);
    setPendingDelete(null);
  };
  const nearest = nearestDeadline(data.projects);
  const create = () => { if (newName.trim()) { onCreateProject(newName.trim()); setNewName(''); } };
  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    try { importBackup(await file.text()); onImportData(); setMessage('백업을 불러왔어요.'); }
    catch (e) { setMessage(`가져오기 실패: ${e instanceof Error ? e.message : '잘못된 파일'}`); }
  };
  return (
    <div className="space-y-5">
      <section className="rounded-3xl bg-emerald-700 p-5 text-white shadow-sm sm:p-6">
        <h1 className="text-xl font-extrabold sm:text-2xl">아이디어 씨앗에서 출원까지</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-emerald-50">메모 → 인터뷰 → 선행기술 체크 → 명세서 초안 → 셀프 출원 순서로 진행해요. 데이터는 이 브라우저에만 저장되니, 가끔 JSON 백업을 내려받아 두세요.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {activeProject && <button onClick={() => onContinue(activeProject, nextStepIndex(activeProject))} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"><Play className="h-4 w-4" />이어서 작업하기</button>}
          <button onClick={onOpenHelp} className="rounded-xl border border-emerald-200 px-4 py-2 text-sm font-semibold hover:bg-emerald-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">사용 방법 보기</button>
        </div>
      </section>

      {nearest && (
        <section aria-label="가장 가까운 기한" className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4 shadow-sm ${nearest.days < 0 ? 'border-rose-300' : 'border-slate-200'}`}>
          <div>
            <p className="flex items-center gap-2 font-bold text-slate-900"><CalendarClock className="h-5 w-5 text-emerald-600" />가장 가까운 기한</p>
            <p className="mt-1 text-sm text-slate-600">{nearest.project.name} · {nearest.deadline.label} · {formatKDate(nearest.deadline.date)}</p>
            {nearest.days < 0 && <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-rose-700"><AlertTriangle className="h-3.5 w-3.5" />기한이 지났어요. 특허로에서 상태를 확인해 주세요.</p>}
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-sm font-bold text-white ${nearest.days < 0 ? 'bg-rose-600' : 'bg-emerald-600'}`}>{ddayLabel(nearest.days)}</span>
            <button onClick={() => onOpenScheduler(nearest.project)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">스케줄러 열기</button>
          </div>
        </section>
      )}

      <section aria-label="빠른 작업" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-bold text-slate-900">빠른 작업</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="dashboard-new-project">새 프로젝트 이름</label>
          <input id="dashboard-new-project" value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && create()} placeholder="새 프로젝트 이름" className="min-w-[180px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          <button onClick={create} disabled={!newName.trim()} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"><Plus className="h-4 w-4" />새 프로젝트</button>
          <button onClick={() => exportBackup(data)} className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50"><Download className="h-4 w-4" />백업 내보내기</button>
          <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50"><Upload className="h-4 w-4" />백업 가져오기<input type="file" accept="application/json,.json" className="hidden" onChange={(e) => { void handleImport(e.target.files?.[0]); e.target.value = ''; }} /></label>
          <button onClick={onOpenApiKey} className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50"><KeyRound className="h-4 w-4" />{demoMode ? 'API 키 등록 (현재 데모)' : 'API 키 설정'}</button>
        </div>
        {demoMode && <p className="mt-2 text-xs text-slate-500">데모 모드는 AI 생성에만 해당해요. 프로젝트 만들기·삭제·저장은 키가 없어도 그대로 동작해요.</p>}
        {message && <p role="status" className="mt-2 text-xs font-semibold text-emerald-700">{message}</p>}
      </section>

      <section aria-label="프로젝트 목록">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-slate-900">내 프로젝트 ({data.projects.length})</h2>
          {data.projects.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50">
                <input type="checkbox" aria-label="모든 프로젝트 선택" checked={allSelected}
                  onChange={(e) => setSelectedIds(e.target.checked ? data.projects.map((p) => p.id) : [])}
                  className="h-4 w-4 accent-rose-600" />
                전체 선택
              </label>
              <span role="status" className="font-semibold text-slate-500">{selectedIds.length}개 선택됨</span>
              {selectedIds.length > 0 && (
                <button onClick={() => setSelectedIds([])} className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50">선택 해제</button>
              )}
              <button disabled={selectedIds.length === 0}
                onClick={() => setPendingDelete(data.projects.filter((p) => selectedIds.includes(p.id)))}
                className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-2.5 py-1.5 font-bold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40">
                <Trash2 className="h-3.5 w-3.5" />선택 삭제{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
              </button>
            </div>
          )}
        </div>
        {data.projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            <p className="font-semibold text-slate-700">내 프로젝트가 비어 있어요.</p>
            <p className="mt-1 text-sm">삭제한 프로젝트는 자동으로 다시 생기지 않아요. 위의 빠른 작업에서 새 프로젝트를 만들어 시작해 보세요.</p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {data.projects.map((p) => {
              const done = stepCompletion(p); const pct = progressPercent(p); const next = nextStepIndex(p);
              const isActive = p.id === activeProject?.id;
              const isSelected = selectedIds.includes(p.id);
              return (
                <li key={p.id} className={`rounded-2xl border p-4 shadow-sm ${isSelected ? 'border-rose-400 bg-rose-50/60 ring-1 ring-rose-200' : isActive ? 'border-emerald-400 bg-white ring-1 ring-emerald-200' : 'border-slate-200 bg-white'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <label className="flex min-w-0 cursor-pointer items-start gap-2">
                      <input type="checkbox" aria-label={`${p.name} 프로젝트 선택`} checked={isSelected}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => toggleSelected(p.id, e.target.checked)}
                        className="mt-1 h-4 w-4 shrink-0 accent-rose-600" />
                      <h3 className="font-bold text-slate-900">{p.name}</h3>
                    </label>
                    <StatusBadge status={p.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">마지막 수정: {new Date(p.updatedAt).toLocaleString('ko-KR')}</p>
                  <div className="mt-3" aria-label={`진행률 ${pct}%`}>
                    <div className="flex justify-between text-xs text-slate-500"><span>{done.filter(Boolean).length}/{STEP_LABELS.length} 단계 완료</span><span>{pct}%</span></div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} /></div>
                    <ol className="mt-2 flex flex-wrap gap-1">{STEP_LABELS.map((label, i) => <li key={label} className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${done[i] ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>{done[i] ? '✓ ' : ''}{label}</li>)}</ol>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">다음 할 일: <strong>{STEP_LABELS[next]}</strong></p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => { onSelectProject(p.id); onContinue(p, next); }} className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">이어서 하기</button>
                    <button onClick={() => { onSelectProject(p.id); onOpenScheduler(p); }} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">스케줄러</button>
                    {isActive && <span className="self-center text-xs font-semibold text-emerald-700">현재 선택됨</span>}
                    <button onClick={(e) => { e.stopPropagation(); setPendingDelete([p]); }}
                      aria-label={`${p.name} 프로젝트 삭제`}
                      className="ml-auto inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500">
                      <Trash2 className="h-3.5 w-3.5" />삭제
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <DeleteProjectsModal projects={pendingDelete} onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete} onExportBackup={() => exportBackup(data)} />
    </div>
  );
}
