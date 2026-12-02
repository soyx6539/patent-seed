import { useEffect, useMemo, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import TopNav from '@/components/TopNav';
import StepIndicator from '@/components/StepIndicator';
import ApiKeyModal from '@/components/ApiKeyModal';
import MemoSketchStep from '@/components/MemoSketchStep';
import InterviewStep from '@/components/InterviewStep';
import KiprisStep from '@/components/KiprisStep';
import DraftStep from '@/components/DraftStep';
import FilingStep from '@/components/FilingStep';
import SchedulerTab from '@/components/SchedulerTab';
import { getApiKey, loadData, saveData } from '@/lib/storage';
import { createProject } from '@/lib/storage';
import type { AppData, Project } from '@/types';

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

  useEffect(() => {
    saveData(data);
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

            {showSchedulerTab ? (
              <SchedulerTab project={activeProject} onChange={onChangeActive} onBack={() => setShowSchedulerTab(false)} />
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
                {step === 0 && <MemoSketchStep project={activeProject} onChange={onChangeActive} />}
                {step === 1 && (
                  <InterviewStep project={activeProject} apiKey={apiKey} onChange={onChangeActive} />
                )}
                {step === 2 && <KiprisStep project={activeProject} apiKey={apiKey} onChange={onChangeActive} />}
                {step === 3 && <DraftStep project={activeProject} apiKey={apiKey} onChange={onChangeActive} />}
                {step === 4 && <FilingStep project={activeProject} onChange={onChangeActive} />}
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
