import { useEffect, useMemo, useState } from 'react';
import { CalendarClock, RotateCcw, ArrowLeft, ArrowRight } from 'lucide-react';
import TopNav from '@/components/TopNav';
import StepIndicator from '@/components/StepIndicator';
import ApiKeyModal from '@/components/ApiKeyModal';
import MemoSketchStep from '@/components/MemoSketchStep';
import InterviewStep from '@/components/InterviewStep';
import KiprisStep from '@/components/KiprisStep';
import DraftStep from '@/components/DraftStep';
import FilingStep from '@/components/FilingStep';
import SchedulerTab from '@/components/SchedulerTab';
import { exportBackup, getApiKey, loadData, saveData, createProject } from '@/lib/storage';
import { EMPTY_DRAFT, type AppData, type Project } from '@/types';

const STEPS = [
  '메모 & 스케치',
  '작은 질문 인터뷰',
  '선행기술 체크',
  '명세서 초안',
  '셀프 출원 & 스케줄러',
];

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [step, setStep] = useState(0);
  const [showSchedulerTab, setShowSchedulerTab] = useState(false);
  const [apiKeyModal, setApiKeyModal] = useState(false);
  const [apiKeyVersion, setApiKeyVersion] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    setSaveFailed(!saveData(data));
  }, [data]);

  const activeProject = useMemo(
    () => data.projects.find((p) => p.id === data.activeProjectId) ?? data.projects[0] ?? null,
    [data],
  );

  const apiKey = apiKeyVersion >= 0 ? getApiKey() : '';

  const updateProject = (id: string, patch: Partial<Project>) =>
    setData((d) => ({
      ...d,
      projects: d.projects.map((p) =>
        p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p,
      ),
    }));

  const onChangeActive = (patch: Partial<Project>) => {
    if (activeProject) updateProject(activeProject.id, patch);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNav
        projects={data.projects}
        activeProject={activeProject}
        onSelectProject={(id) => setData((d) => ({ ...d, activeProjectId: id }))}
        onCreateProject={(name) => {
          const p = createProject(name);
          setData((d) => ({ projects: [...d.projects, p], activeProjectId: p.id }));
          setStep(0);
          setShowSchedulerTab(false);
        }}
        onDeleteProject={(id) =>
          setData((d) => {
            const projects = d.projects.filter((p) => p.id !== id);
            return {
              projects,
              activeProjectId:
                d.activeProjectId === id ? projects[0]?.id ?? null : d.activeProjectId,
            };
          })
        }
        onUpdateProject={updateProject}
        onImportData={() => setData(loadData())}
        demoMode={!apiKey}
        onOpenApiKey={() => {
          setApiKeyModal(true);
          setApiKeyVersion((v) => v + 1);
        }}
      />

      <main className="mx-auto max-w-5xl px-4 py-5 pb-16">
        {saveFailed && (
          <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <p>
              <strong>저장에 실패했어요.</strong> 브라우저 저장 공간이 부족할 수 있습니다.
              스케치를 줄이거나 지금 백업을 내려받아 주세요.
            </p>
            <button
              onClick={() => exportBackup(data)}
              className="shrink-0 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              JSON 백업 다운로드
            </button>
          </div>
        )}
        {activeProject ? (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  {activeProject.name}
                </h1>
                <p className="text-xs text-slate-500">
                  마지막 수정: {new Date(activeProject.updatedAt).toLocaleString('ko-KR')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    if (
                      window.confirm(
                        `'${activeProject.name}' 프로젝트의 이전 내용(메모, 스케치, 인터뷰, 명세서, 일정)을 모두 삭제하고 초기화할까요?`,
                      )
                    ) {
                      onChangeActive({
                        status: '작성 중',
                        memo: '',
                        sketches: [],
                        interview: [],
                        kiprisQueries: [],
                        priorArt: [],
                        differentiationNote: '',
                        draft: { ...EMPTY_DRAFT, title: activeProject.name },
                        filing: {
                          applicationNumber: '',
                          applicationDate: '',
                          feePaid: false,
                          examRequested: false,
                          completedSteps: {},
                        },
                      });
                      setStep(0);
                      setShowSchedulerTab(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  title="이전 내용 모두 삭제하고 초기화"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  초기화
                </button>
                <button
                  onClick={() => setShowSchedulerTab((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    showSchedulerTab
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CalendarClock className="h-3.5 w-3.5" />
                  3년 심사청구 스케줄러
                </button>
              </div>
            </div>

            {showSchedulerTab ? (
              <SchedulerTab key={activeProject.id} project={activeProject} onChange={onChangeActive} onBack={() => setShowSchedulerTab(false)} />
            ) : (
              <>
                <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
                  <StepIndicator
                    steps={STEPS}
                    current={step}
                    onSelect={(i) => {
                      setStep(i);
                      setShowSchedulerTab(false);
                    }}
                  />
                </div>
                {step === 0 && <MemoSketchStep key={activeProject.id} project={activeProject} onChange={onChangeActive} />}
                {step === 1 && (
                  <InterviewStep key={activeProject.id} project={activeProject} apiKey={apiKey} onChange={onChangeActive} />
                )}
                {step === 2 && <KiprisStep key={activeProject.id} project={activeProject} apiKey={apiKey} onChange={onChangeActive} />}
                {step === 3 && <DraftStep key={activeProject.id} project={activeProject} apiKey={apiKey} onChange={onChangeActive} />}
                {step === 4 && <FilingStep key={activeProject.id} project={activeProject} onChange={onChangeActive} />}

                <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
                  <button
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    disabled={step === 0}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    이전 단계
                  </button>
                  {step < STEPS.length - 1 && (
                    <button
                      onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                    >
                      다음 단계 ({STEPS[step + 1]})
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            상단 메뉴에서 새 프로젝트를 만들어 시작하세요.
          </div>
        )}
      </main>

      <ApiKeyModal open={apiKeyModal} onClose={() => setApiKeyModal(false)} />
    </div>
  );
}
