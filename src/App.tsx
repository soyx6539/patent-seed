import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, ArrowLeft, ArrowRight, Home } from 'lucide-react';
import TopNav from '@/components/TopNav';
import { NAV_ITEMS } from '@/components/navItems';
import StepIndicator from '@/components/StepIndicator';
import StepGuide from '@/components/StepGuide';
import Dashboard from '@/components/Dashboard';
import HelpView from '@/components/HelpView';
import SettingsView from '@/components/SettingsView';
import ApiKeyModal from '@/components/ApiKeyModal';
import MemoSketchStep from '@/components/MemoSketchStep';
import InterviewStep from '@/components/InterviewStep';
import KiprisStep from '@/components/KiprisStep';
import DraftStep from '@/components/DraftStep';
import FilingStep from '@/components/FilingStep';
import SchedulerTab from '@/components/SchedulerTab';
import { AI_PROVIDER_LABELS, exportBackup, getAiConfig, loadData, saveData, createProject } from '@/lib/storage';
import { STEP_LABELS, stepCompletion } from '@/lib/progress';
import type { AppView } from '@/lib/views';
import { EMPTY_DRAFT, type AppData, type Project } from '@/types';

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [view, setView] = useState<AppView>('home');
  const [step, setStep] = useState(0);
  const [apiKeyModal, setApiKeyModal] = useState(false);
  const [apiKeyVersion, setApiKeyVersion] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => { setSaveFailed(!saveData(data)); }, [data]);
  const activeProject = useMemo(
    () => data.projects.find((p) => p.id === data.activeProjectId) ?? data.projects[0] ?? null,
    [data],
  );
  const aiConfig = apiKeyVersion >= 0 ? getAiConfig() : getAiConfig();
  const apiKey = aiConfig.apiKey;
  const updateProject = (id: string, patch: Partial<Project>) =>
    setData((d) => ({ ...d, projects: d.projects.map((p) => p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p) }));
  const onChangeActive = (patch: Partial<Project>) => { if (activeProject) updateProject(activeProject.id, patch); };
  const selectProject = (id: string) => setData((d) => ({ ...d, activeProjectId: id }));
  const createAndOpen = (name: string) => {
    const p = createProject(name);
    setData((d) => ({ projects: [...d.projects, p], activeProjectId: p.id }));
    setStep(0); setView('work');
  };
  const deleteProjects = (ids: string[]) => setData((d) => {
    const remaining = d.projects.filter((p) => !ids.includes(p.id));
    // Deleting every project leaves a genuinely empty list. Auto-creating
    // a replacement "새 프로젝트" made it look like deletion had failed
    // (the count stayed at 1), so the empty state is shown instead and
    // the user creates a project explicitly when they want one.
    if (remaining.length === 0) return { projects: [], activeProjectId: null };
    return {
      projects: remaining,
      activeProjectId: d.activeProjectId && remaining.some((p) => p.id === d.activeProjectId)
        ? d.activeProjectId : remaining[0].id,
    };
  });
  const deleteProject = (id: string) => deleteProjects([id]);
  const openApiKey = () => { setApiKeyModal(true); setApiKeyVersion((v) => v + 1); };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNav projects={data.projects} activeProject={activeProject} view={view} onNavigate={setView}
        onSelectProject={selectProject} onCreateProject={createAndOpen} onUpdateProject={updateProject}
        demoMode={!apiKey} aiProviderLabel={AI_PROVIDER_LABELS[aiConfig.provider]} onOpenApiKey={openApiKey} />
      <main className="mx-auto max-w-5xl px-4 py-5 pb-24 sm:pb-16">
        {saveFailed && (
          <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <p><strong>저장에 실패했어요.</strong> 브라우저 저장 공간이 부족하거나 이 화면에서 저장이 막혀 있을 수 있어요. 이 상태에서는 새로고침하면 변경(삭제 포함)이 사라질 수 있으니, 지금 JSON 백업을 내려받아 주세요.</p>
            <button onClick={() => exportBackup(data)} className="shrink-0 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700">JSON 백업 다운로드</button>
          </div>
        )}

        {view === 'home' && (
          <Dashboard data={data} activeProject={activeProject} demoMode={!apiKey}
            onSelectProject={selectProject} onCreateProject={createAndOpen}
            onContinue={(_p, s) => { setStep(s); setView('work'); }}
            onOpenScheduler={() => setView('scheduler')} onOpenApiKey={openApiKey}
            onImportData={() => setData(loadData())} onOpenHelp={() => setView('help')} onDeleteProjects={deleteProjects} />
        )}
        {view === 'help' && <HelpView />}
        {view === 'settings' && (
          <SettingsView data={data} activeProject={activeProject} demoMode={!apiKey} aiProviderLabel={AI_PROVIDER_LABELS[aiConfig.provider]} aiModel={aiConfig.model} onOpenApiKey={openApiKey}
            onImportData={() => setData(loadData())} onUpdateProject={updateProject} onDeleteProject={deleteProject} />
        )}

        {(view === 'work' || view === 'scheduler') && !activeProject && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            <p>아직 프로젝트가 없어요.</p>
            <button onClick={() => setView('home')} className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"><Home className="h-4 w-4" />홈에서 새 프로젝트 만들기</button>
          </div>
        )}

        {view === 'scheduler' && activeProject && (
          <>
            <div className="mb-4"><h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{activeProject.name}</h1>
            <p className="text-xs text-slate-500">마지막 수정: {new Date(activeProject.updatedAt).toLocaleString('ko-KR')}</p></div>
            <SchedulerTab key={activeProject.id} project={activeProject} onChange={onChangeActive} onBack={() => setView('work')} />
          </>
        )}

        {view === 'work' && activeProject && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{activeProject.name}</h1>
                <p className="text-xs text-slate-500">마지막 수정: {new Date(activeProject.updatedAt).toLocaleString('ko-KR')}</p>
              </div>
              <button onClick={() => {
                  if (window.confirm(`'${activeProject.name}' 프로젝트의 이전 내용(메모, 스케치, 인터뷰, 명세서, 일정)을 모두 삭제하고 초기화할까요? 먼저 백업을 내려받았는지 확인해 주세요.`)) {
                    onChangeActive({ status: '작성 중', memo: '', sketches: [], interview: [], kiprisQueries: [], priorArt: [], differentiationNote: '',
                      draft: { ...EMPTY_DRAFT, title: activeProject.name },
                      filing: { applicationNumber: '', applicationDate: '', feePaid: false, examRequested: false, completedSteps: {} } });
                    setStep(0);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100" title="이전 내용 모두 삭제하고 초기화">
                <RotateCcw className="h-3.5 w-3.5" />초기화
              </button>
            </div>
            <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
              <StepIndicator steps={STEP_LABELS} current={step} completed={stepCompletion(activeProject)} onSelect={setStep} />
            </div>
            <StepGuide step={step} />
            {step === 0 && <MemoSketchStep key={activeProject.id} project={activeProject} onChange={onChangeActive} />}
            {step === 1 && <InterviewStep key={activeProject.id} project={activeProject} aiConfig={aiConfig} onChange={onChangeActive} />}
            {step === 2 && <KiprisStep key={activeProject.id} project={activeProject} aiConfig={aiConfig} onChange={onChangeActive} />}
            {step === 3 && <DraftStep key={activeProject.id} project={activeProject} aiConfig={aiConfig} onChange={onChangeActive} />}
            {step === 4 && <FilingStep key={activeProject.id} project={activeProject} onChange={onChangeActive} />}
            <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
              <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
                <ArrowLeft className="h-4 w-4" />이전 단계
              </button>
              {step < STEP_LABELS.length - 1 ? (
                <button onClick={() => setStep((s) => Math.min(STEP_LABELS.length - 1, s + 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
                  다음 단계 ({STEP_LABELS[step + 1]})<ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button onClick={() => setView('scheduler')} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
                  스케줄러에서 기한 확인<ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </>
        )}
      </main>

      <nav aria-label="모바일 주요 메뉴" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur sm:hidden">
        <ul className="grid grid-cols-5">
          {NAV_ITEMS.map(({ view: v, label, icon: Icon }) => (
            <li key={v}>
              <button onClick={() => setView(v)} aria-current={view === v ? 'page' : undefined}
                className={`flex w-full flex-col items-center gap-0.5 py-2 text-[11px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 ${view === v ? 'text-emerald-700' : 'text-slate-500'}`}>
                <Icon className="h-5 w-5" />{label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <ApiKeyModal open={apiKeyModal} onClose={() => setApiKeyModal(false)} onSaved={() => setApiKeyVersion((v) => v + 1)} />
    </div>
  );
}
