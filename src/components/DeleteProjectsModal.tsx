import { useEffect, useRef } from 'react';
import { AlertTriangle, Download, Trash2, X } from 'lucide-react';
import type { Project } from '@/types';

interface Props {
  projects: Project[] | null;
  onCancel: () => void;
  onConfirm: () => void;
  onExportBackup?: () => void;
}

export default function DeleteProjectsModal({ projects, onCancel, onConfirm, onExportBackup }: Props) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!projects?.length) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [projects, onCancel]);

  if (!projects?.length) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-3 sm:items-center"
      onClick={onCancel} data-testid="delete-projects-backdrop">
      <div role="dialog" aria-modal="true" aria-labelledby="delete-projects-title"
        className="w-full max-w-md rounded-3xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <h2 id="delete-projects-title" className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <AlertTriangle className="h-5 w-5 text-rose-600" />
            프로젝트 {projects.length}개를 삭제할까요?
          </h2>
          <button onClick={onCancel} aria-label="삭제 취소하고 닫기"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul className="mt-3 max-h-40 space-y-1 overflow-y-auto rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-900">
          {projects.map((p) => <li key={p.id} className="truncate">· {p.name}</li>)}
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          삭제하면 메모·스케치·인터뷰·명세서·일정이 모두 사라지고 <strong className="text-rose-700">되돌릴 수 없어요.</strong>
          {' '}먼저 JSON 백업을 내려받아 두는 것을 권해요.
        </p>
        {onExportBackup && (
          <button onClick={onExportBackup}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
            <Download className="h-4 w-4" />삭제 전에 백업 내보내기
          </button>
        )}
        <div className="mt-5 flex gap-2">
          <button ref={cancelRef} onClick={onCancel}
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
            취소
          </button>
          <button onClick={onConfirm}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500">
            <Trash2 className="h-4 w-4" />{projects.length}개 삭제
          </button>
        </div>
      </div>
    </div>
  );
}
