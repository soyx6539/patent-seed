import { useState } from 'react';
import {
  Sprout,
  Download,
  Upload,
  KeyRound,
  Plus,
  Trash2,
  RotateCcw,
  Menu,
  X,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import type { Project, ProjectStatus } from '@/types';
import { exportBackup, importBackup, resetToSample } from '@/lib/storage';

function exportBackupTo(projects: Project[], active: Project | null) {
  exportBackup({ projects, activeProjectId: active?.id ?? null });
}

interface Props {
  projects: Project[];
  activeProject: Project | null;
  onSelectProject: (id: string) => void;
  onCreateProject: (name: string) => void;
  onDeleteProject: (id: string) => void;
  onUpdateProject: (id: string, patch: Partial<Project>) => void;
  onImportData: () => void;
  demoMode: boolean;
  onOpenApiKey: () => void;
}

const STATUSES: ProjectStatus[] = ['작성 중', '제출 준비 완료', '출원 완료'];

export default function TopNav({
  projects,
  activeProject,
  onSelectProject,
  onCreateProject,
  onDeleteProject,
  onUpdateProject,
  onImportData,
  demoMode,
  onOpenApiKey,
}: Props) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      importBackup(text);
      onImportData();
      alert('백업을 불러왔습니다.');
    } catch (e) {
      alert(`가져오기 실패: ${e instanceof Error ? e.message : '잘못된 파일'}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Sprout className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">PatentSeed</span>
        </div>

        <div className="mx-2 hidden flex-1 items-center gap-2 md:flex">
          <select
            value={activeProject?.id ?? ''}
            onChange={(e) => onSelectProject(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          {activeProject && <StatusBadge status={activeProject.status} />}
          {activeProject && (
            <select
              value={activeProject.status}
              onChange={(e) =>
                onUpdateProject(activeProject.id, { status: e.target.value as ProjectStatus })
              }
              className="rounded-xl border border-slate-200 px-2 py-1.5 text-xs text-slate-500 hover:border-emerald-400"
              aria-label="상태 변경"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  상태: {s}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={() => {
              const name = window.prompt('새 특허 프로젝트 이름을 입력하세요:', '새 발명 아이디어');
              if (name && name.trim()) {
                onCreateProject(name.trim());
              }
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            title="빈 새 프로젝트 만들기"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>새 프로젝트</span>
          </button>
          <button
            onClick={onOpenApiKey}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold ${
              demoMode
                ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
            }`}
            title={demoMode ? '데모 모드 (API 키 없음)' : 'OpenAI API 키 연결됨'}
          >
            <KeyRound className="h-3.5 w-3.5" />
            {demoMode ? '데모 모드' : 'API 키 연결됨'}
          </button>
          <button
            onClick={() => setSettingsOpen((v) => !v)}
            className="rounded-xl border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50 md:hidden"
            aria-label="설정"
          >
            {settingsOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setSettingsOpen((v) => !v)}
            className="hidden rounded-xl border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50 md:block"
            aria-label="백업 및 프로젝트 관리"
          >
            {settingsOpen ? <X className="h-4 w-4" /> : <Download className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {settingsOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3">
          <div className="mx-auto max-w-5xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 md:hidden">
              <select
                value={activeProject?.id ?? ''}
                onChange={(e) => onSelectProject(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {activeProject && <StatusBadge status={activeProject.status} />}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newName.trim()) {
                    onCreateProject(newName.trim());
                    setNewName('');
                  }
                }}
                placeholder="새 프로젝트 이름"
                className="min-w-[160px] flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                onClick={() => {
                  if (newName.trim()) {
                    onCreateProject(newName.trim());
                    setNewName('');
                  }
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" /> 새 프로젝트
              </button>
              {activeProject && projects.length > 1 && (
                <button
                  onClick={() => {
                    if (window.confirm(`"${activeProject.name}" 프로젝트를 삭제할까요?`)) {
                      onDeleteProject(activeProject.id);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> 현재 프로젝트 삭제
                </button>
              )}
              <span className="flex-1" />
              <button
                onClick={() => exportBackupTo(projects, activeProject)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" /> JSON 백업
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" /> JSON 가져오기
                <input
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    void handleImportFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                onClick={() => {
                  if (window.confirm('모든 데이터를 지우고 샘플 프로젝트로 초기화할까요?')) {
                    resetToSample();
                    onImportData();
                  }
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" /> 초기화
              </button>
            </div>

            {activeProject && (
              <input
                value={activeProject.name}
                onChange={(e) => onUpdateProject(activeProject.id, { name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-800"
                aria-label="프로젝트 이름 변경"
              />
            )}
          </div>
        </div>
      )}
    </header>
  );
}
