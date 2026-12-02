import type { ProjectStatus } from '@/types';

const STYLES: Record<ProjectStatus, string> = {
  '작성 중': 'bg-amber-100 text-amber-800 border-amber-200',
  '제출 준비 완료': 'bg-sky-100 text-sky-800 border-sky-200',
  '출원 완료': 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export default function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${STYLES[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
