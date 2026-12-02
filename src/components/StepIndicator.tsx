interface Props {
  steps: string[];
  current: number;
  onSelect: (i: number) => void;
}

export default function StepIndicator({ steps, current, onSelect }: Props) {
  return (
    <nav aria-label="진행 단계" className="w-full overflow-x-auto">
      <ol className="flex items-center gap-1 min-w-max px-1 pb-1">
        {steps.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={label} className="flex items-center">
              <button
                onClick={() => onSelect(i)}
                className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : done
                      ? 'text-emerald-700 hover:bg-emerald-50'
                      : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {i + 1}
                </span>
                <span className="whitespace-nowrap">{label}</span>
              </button>
              {i < steps.length - 1 && (
                <span className={`mx-1 h-0.5 w-3 rounded sm:w-5 ${done ? 'bg-emerald-400' : 'bg-slate-200'}`} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
