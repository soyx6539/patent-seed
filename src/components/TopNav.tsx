import { useState } from 'react';
import { Sprout, KeyRound, Plus } from 'lucide-react';
import { NAV_ITEMS } from '@/components/navItems';
import StatusBadge from '@/components/StatusBadge';
import type { Project, ProjectStatus } from '@/types';
import type { AppView } from '@/lib/views';

interface Props {
  projects: Project[]; activeProject: Project | null; view: AppView;
  onNavigate: (view: AppView) => void;
  onSelectProject: (id: string) => void;
  onCreateProject: (name: string) => void;
  onUpdateProject: (id: string, patch: Partial<Project>) => void;
  demoMode: boolean; aiProviderLabel?: string; onOpenApiKey: () => void;
}
const STATUSES: ProjectStatus[] = ['작성 중', '제출 준비 완료', '출원 완료'];

export default function TopNav({ projects, activeProject, view, onNavigate, onSelectProject, onCreateProject, onUpdateProject, demoMode, aiProviderLabel = 'AI', onOpenApiKey }: Props) {
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const create = () => { if (newName.trim()) { onCreateProject(newName.trim()); setNewName(''); setNewOpen(false); } };
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
        <button onClick={() => onNavigate('home')} className="flex items-center gap-2 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500" aria-label="홈으로 이동">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white"><Sprout className="h-5 w-5" /></span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">PatentSeed</span>
        </button>
        <nav aria-label="주요 메뉴" className="order-3 hidden w-full items-center gap-1 sm:order-none sm:flex sm:w-auto">
          {NAV_ITEMS.map(({ view: v, label, icon: Icon }) => (
            <button key={v} onClick={() => onNavigate(v)} aria-current={view === v ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${view === v ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              <Icon className="h-4 w-4" />{label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={() => setNewOpen((v) => !v)} aria-expanded={newOpen} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"><Plus className="h-3.5 w-3.5" />새 프로젝트</button>
          <button onClick={onOpenApiKey} className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold ${demoMode ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'}`} title={demoMode ? `데모 모드 (${aiProviderLabel} API 키 없음)` : `${aiProviderLabel} API 키 연결됨`}>
            <KeyRound className="h-3.5 w-3.5" />{demoMode ? '데모 모드' : `${aiProviderLabel} 연결됨`}
          </button>
        </div>
      </div>
      <div className="border-t border-slate-100 px-4 py-2">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2">
          <label htmlFor="nav-project" className="text-xs font-bold text-slate-500">프로젝트</label>
          <select id="nav-project" value={activeProject?.id ?? ''} disabled={projects.length === 0} onChange={(e) => onSelectProject(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:text-slate-400 sm:max-w-xs">
            {projects.length === 0 && <option value="">프로젝트 없음</option>}
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          {activeProject && <StatusBadge status={activeProject.status} />}
          {activeProject && (
            <>
              <label htmlFor="nav-status" className="sr-only">상태 변경</label>
              <select id="nav-status" value={activeProject.status} onChange={(e) => onUpdateProject(activeProject.id, { status: e.target.value as ProjectStatus })} className="rounded-xl border border-slate-200 px-2 py-1.5 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                {STATUSES.map((s) => <option key={s} value={s}>상태: {s}</option>)}
              </select>
            </>
          )}
        </div>
        {newOpen && (
          <div className="mx-auto mt-2 flex max-w-5xl flex-wrap items-center gap-2">
            <label htmlFor="nav-new-project" className="sr-only">새 프로젝트 이름</label>
            <input id="nav-new-project" autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && create()} placeholder="새 발명 아이디어" className="min-w-[180px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <button onClick={create} disabled={!newName.trim()} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-40">만들기</button>
            <button onClick={() => setNewOpen(false)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">취소</button>
          </div>
        )}
      </div>
    </header>
  );
}
