import { useState } from 'react';
import { Download, KeyRound, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { AppData, Project, ProjectStatus } from '@/types';
import { exportBackup, importBackup, resetToSample } from '@/lib/storage';
import DeleteProjectsModal from '@/components/DeleteProjectsModal';

interface Props {
  data: AppData; activeProject: Project | null; demoMode: boolean; aiProviderLabel?: string; aiModel?: string;
  onOpenApiKey: () => void; onImportData: () => void;
  onUpdateProject: (id: string, patch: Partial<Project>) => void;
  onDeleteProject: (id: string) => void;
}
const STATUSES: ProjectStatus[] = ['작성 중','제출 준비 완료','출원 완료'];
export default function SettingsView({ data, activeProject, demoMode, aiProviderLabel = 'AI', aiModel, onOpenApiKey, onImportData, onUpdateProject, onDeleteProject }: Props) {
  const [message, setMessage] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Project[] | null>(null);
  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    try { importBackup(await file.text()); onImportData(); setMessage('백업을 불러왔어요.'); }
    catch (e) { setMessage(`가져오기 실패: ${e instanceof Error ? e.message : '잘못된 파일'}`); }
  };
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold text-slate-900">설정 · 백업</h1>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-slate-900">백업</h2>
        <p className="mt-1 text-sm text-slate-600">데이터는 이 브라우저에만 있어요. 기기를 바꾸기 전이나 중요한 작업을 마친 뒤 JSON 백업을 내려받아 두세요.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => exportBackup(data)} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"><Download className="h-4 w-4" />JSON 백업 내보내기</button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50"><Upload className="h-4 w-4" />JSON 백업 가져오기<input type="file" accept="application/json,.json" className="hidden" onChange={(e) => { void handleImport(e.target.files?.[0]); e.target.value=''; }} /></label>
        </div>
        {message && <p role="status" className="mt-2 text-xs text-slate-600">{message}</p>}
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-slate-900">AI 연결</h2>
        <p className="mt-1 text-sm text-slate-600">{demoMode ? `현재 ${aiProviderLabel} 데모 모드예요. ${aiProviderLabel} API 키를 등록하면 실제 AI 생성을 사용할 수 있어요. 데모 모드는 AI 생성에만 해당하고, 프로젝트 삭제·저장은 그대로 동작해요.` : `${aiProviderLabel} API 키가 연결돼 있어요${aiModel ? ` (모델: ${aiModel})` : ''}. OpenAI와 Gemini 중 골라 쓸 수 있어요.`}</p>
        <button onClick={onOpenApiKey} className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50"><KeyRound className="h-4 w-4" />API 키 설정 열기</button>
      </section>
      {activeProject && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-900">현재 프로젝트</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div><label htmlFor="settings-project-name" className="text-xs font-bold text-slate-500">프로젝트 이름</label><input id="settings-project-name" value={activeProject.name} onChange={(e) => onUpdateProject(activeProject.id, { name: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" /></div>
            <div><label htmlFor="settings-project-status" className="text-xs font-bold text-slate-500">상태</label><select id="settings-project-status" value={activeProject.status} onChange={(e) => onUpdateProject(activeProject.id, { status: e.target.value as ProjectStatus })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
          </div>
        </section>
      )}
      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
        <h2 className="font-bold text-rose-900">주의가 필요한 작업</h2>
        <p className="mt-1 text-sm text-rose-800">삭제와 초기화는 되돌리기 어려워요. 먼저 JSON 백업을 내려받아 두세요.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {activeProject && <button onClick={() => setPendingDelete([activeProject])} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"><Trash2 className="h-4 w-4" />현재 프로젝트 삭제</button>}
          <button onClick={() => { if (window.confirm('모든 데이터를 지우고 샘플 프로젝트로 초기화할까요? 먼저 백업을 내려받았는지 확인해 주세요.')) { resetToSample(); onImportData(); } }} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"><RotateCcw className="h-4 w-4" />샘플로 초기화</button>
        </div>
      </section>
      <DeleteProjectsModal projects={pendingDelete} onCancel={() => setPendingDelete(null)}
        onExportBackup={() => exportBackup(data)}
        onConfirm={() => {
          if (pendingDelete?.length) { onDeleteProject(pendingDelete[0].id); setMessage('현재 프로젝트를 삭제했어요.'); }
          setPendingDelete(null);
        }} />
    </div>
  );
}
