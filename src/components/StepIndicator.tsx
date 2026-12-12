import { Check } from 'lucide-react';
interface Props { steps: string[]; current: number; completed?: boolean[]; onSelect: (i: number) => void; }
export default function StepIndicator({ steps, current, completed, onSelect }: Props) {
  return (
    <nav aria-label="진행 단계" className="w-full overflow-x-auto">
      <ol className="flex min-w-max items-center gap-1 px-1 pb-1">
        {steps.map((label, i) => {
          const done = completed ? Boolean(completed[i]) : i < current;
          const active = i === current;
          return (
            <li key={label} className="flex items-center">
              <button onClick={() => onSelect(i)} aria-current={active ? 'step' : undefined}
                aria-label={`${i + 1}단계 ${label}${done ? ' 완료' : ''}${active ? ' 현재 단계' : ''}`}
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-sm ${active ? 'bg-emerald-600 text-white shadow-sm' : done ? 'text-emerald-700 hover:bg-emerald-50' : 'text-slate-500 hover:bg-slate-100'}`}>
                <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${active ? 'bg-white/20 text-white' : done ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {done && !active ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                <span className="whitespace-nowrap">{label}</span>
              </button>
              {i < steps.length - 1 && <span aria-hidden className={`mx-1 h-0.5 w-3 rounded sm:w-5 ${done ? 'bg-emerald-400' : 'bg-slate-200'}`} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
