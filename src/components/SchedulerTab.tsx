import { ArrowLeft, CalendarClock, CalendarPlus, AlertTriangle } from 'lucide-react';
import type { Project } from '@/types';
import { daysUntil, ddayLabel, formatKDate, todayISO } from '@/lib/dates';
import { getDeadlines, downloadIcs } from '@/lib/exporters';

interface Props {
  project: Project;
  onChange: (patch: Partial<Project>) => void;
  onBack: () => void;
}

export default function SchedulerTab({ project, onChange, onBack }: Props) {
  const filing = project.filing;
  const deadlines = getDeadlines(filing);

  const setFiling = (patch: Partial<Project['filing']>) =>
    onChange({ filing: { ...filing, ...patch } });

  return (
    <div className="space-y-5">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> 5단계 워크플로로 돌아가기
      </button>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-slate-900">
          <CalendarClock className="h-5 w-5 text-emerald-600" />
          3년 심사청구 스케줄러
        </h2>
        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
          출원일을 기준으로 <strong>출원료 납부 기한(출원일 다음 날)</strong>,{' '}
          <strong>18개월 출원공개 예정일</strong>, <strong>3년 심사청구 마감일</strong>을 자동
          계산합니다. 심사청구 기한을 놓치면 특허가 <strong>취하 간주</strong>되니 반드시 기억해
          두세요.
        </p>
        <ol className="mt-4 grid gap-2 text-xs leading-relaxed text-slate-600 sm:grid-cols-3">
          <li className="rounded-xl bg-slate-50 p-3"><strong className="text-slate-900">출원 직후</strong><br />출원료를 기한 안에 납부해요.</li>
          <li className="rounded-xl bg-slate-50 p-3"><strong className="text-slate-900">18개월 뒤</strong><br />출원 내용이 공개될 예정이에요. 행동 기한은 아니에요.</li>
          <li className="rounded-xl bg-slate-50 p-3"><strong className="text-slate-900">3년 안에</strong><br />심사청구를 해야 심사가 시작돼요.</li>
        </ol>
        <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
          아래 날짜는 앱 계산값입니다. 주말·공휴일 보정과 우선권 등 특수 사정은 반영되지 않았으니,
          최종 기한은 특허로에서 반드시 확인해 주세요.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="filing-number" className="text-xs font-bold text-slate-500">출원번호</label>
            <input
              id="filing-number" value={filing.applicationNumber}
              onChange={(e) => setFiling({ applicationNumber: e.target.value })}
              placeholder="예: 10-2026-0012345"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label htmlFor="filing-date" className="text-xs font-bold text-slate-500">출원일</label>
            <input
              id="filing-date" type="date"
              value={filing.applicationDate}
              max={todayISO()}
              onChange={(e) => setFiling({ applicationDate: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500">출원료 납부</label>
            <button
              onClick={() => setFiling({ feePaid: !filing.feePaid })} aria-pressed={filing.feePaid}
              className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm font-semibold ${
                filing.feePaid
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {filing.feePaid ? '납부 완료' : '납부 전'}
            </button>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500">심사청구</label>
            <button
              onClick={() => setFiling({ examRequested: !filing.examRequested })}
              aria-pressed={Boolean(filing.examRequested)}
              className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm font-semibold ${
                filing.examRequested
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {filing.examRequested ? '심사청구 완료' : '심사청구 전'}
            </button>
          </div>
        </div>
      </section>

      {deadlines.length > 0 ? (
        <section className="space-y-3">
          {deadlines.map((d) => {
            const days = daysUntil(d.date);
            const overdue = !d.completed && !d.informational && days !== null && days < 0;
            const passedInfo = Boolean(d.informational) && days !== null && days < 0;
            return (
              <div
                key={d.key}
                className={`flex items-center justify-between gap-3 rounded-2xl border bg-white p-4 shadow-sm ${
                  overdue ? 'border-rose-300' : 'border-slate-200'
                }`}
              >
                <div>
                  <p className="flex items-center gap-2 font-semibold text-slate-900">
                    {d.label}
                    {d.warn && !d.completed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        <AlertTriangle className="h-3 w-3" /> {d.warn}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatKDate(d.date)} · {d.description}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`block rounded-full px-3 py-1 text-sm font-bold text-white ${
                      overdue ? 'bg-rose-600' : passedInfo ? 'bg-slate-500' : 'bg-emerald-600'
                    }`}
                  >
                    {d.completed ? '완료' : passedInfo ? '공개 예정일 지남' : days === null ? '-' : ddayLabel(days)}
                  </span>
                </div>
              </div>
            );
          })}
          <button
            onClick={() => downloadIcs(project)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-600 px-4 py-3 text-sm font-bold text-white hover:bg-sky-700"
          >
            <CalendarPlus className="h-4 w-4" />
            캘린더 등록 (.ics 다운로드)
          </button>
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
          아직 출원일이 없어요. 출원일을 입력하면 출원료·공개·심사청구 날짜와 D-Day가 표시됩니다.
        </div>
      )}
    </div>
  );
}
