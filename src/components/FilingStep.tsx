import { CalendarPlus, CheckSquare, CalendarClock, Square, AlertTriangle, Info } from 'lucide-react';
import type { Project } from '@/types';
import { daysUntil, ddayLabel, formatKDate, todayISO } from '@/lib/dates';
import { getDeadlines, downloadIcs } from '@/lib/exporters';

interface Props {
  project: Project;
  onChange: (patch: Partial<Project>) => void;
}

const CHECKLIST = [
  { id: 'fee', label: '특허로(patent.go.kr) 회원가입 및 본인 인증' },
  { id: 'doc', label: '명세서 초안 .doc/.md 준비 (특허로 양식에 맞게 붙여넣기)' },
  { id: 'figure', label: '도면 파일 준비 (스케치를 도면 양식으로 정리)' },
  { id: 'feeReduce', label: '개인 발명자 70% 감면 신청 체크 (출원료 약 13,800원)' },
  { id: 'submit', label: '온라인 특허출원 시스템에서 출원서 작성 및 제출' },
  { id: 'feepay', label: '출원료 납부 (출원일 다음 날까지)' },
];

export default function FilingStep({ project, onChange }: Props) {
  const filing = project.filing;
  const deadlines = getDeadlines(filing);
  const doneCount = CHECKLIST.filter((c) => filing.completedSteps?.[c.id]).length;

  const setFiling = (patch: Partial<Project['filing']>) =>
    onChange({ filing: { ...filing, ...patch } });

  const setStep = (id: string, v: boolean) =>
    setFiling({ completedSteps: { ...(filing.completedSteps ?? {}), [id]: v } });

  const confirmFiling = () => {
    if (!filing.applicationNumber.trim()) {
      alert('출원번호를 입력해 주세요.');
      return;
    }
    if (!filing.applicationDate) {
      alert('출원일을 입력해 주세요.');
      return;
    }
    if (!filing.feePaid) {
      alert('출원료 납부 완료를 체크한 후 상태를 변경할 수 있어요.');
      return;
    }
    onChange({ status: '출원 완료', filing: { ...filing } });
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-slate-900">
          <Info className="h-5 w-5 text-emerald-600" />
          특허로 셀프 출원 안내
        </h2>
        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
          개인 발명자는 <strong>특허로(patent.go.kr)</strong>에서 직접 온라인 출원할 수 있고,
          개인(서민·소상공인 등) 감면으로 출원료가 약 <strong>70% 할인된 약 13,800원</strong> 수준입니다.
          아래 체크리스트를 순서대로 진행해 보세요.
        </p>
        <ul className="mt-4 space-y-2">
          {CHECKLIST.map((item) => {
            const checked = Boolean(filing.completedSteps?.[item.id]);
            return (
              <li key={item.id}>
                <button
                  onClick={() => setStep(item.id, !checked)} aria-pressed={checked}
                  className={`flex w-full items-center gap-2.5 rounded-xl border p-3 text-left text-sm transition-colors ${
                    checked
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <Square className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <span className={checked ? 'line-through opacity-70' : ''}>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-right text-xs text-slate-400">
          {doneCount}/{CHECKLIST.length} 완료
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-slate-900">
          <CalendarClock className="h-5 w-5 text-emerald-600" />
          실제 출원 정보 입력
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
              className={`mt-1 flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
                filing.feePaid
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {filing.feePaid ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
              {filing.feePaid ? '납부 완료' : '납부 전'}
            </button>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500">심사청구</label>
            <button
              onClick={() => setFiling({ examRequested: !filing.examRequested })}
              aria-pressed={Boolean(filing.examRequested)}
              className={`mt-1 flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${
                filing.examRequested
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {filing.examRequested ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
              {filing.examRequested ? '심사청구 완료' : '심사청구 전'}
            </button>
          </div>
        </div>
        <button
          onClick={confirmFiling}
          disabled={project.status === '출원 완료'}
          className="mt-4 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {project.status === '출원 완료' ? '출원 완료 상태입니다' : '출원 완료로 상태 변경'}
        </button>
      </section>

      {deadlines.length > 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-bold text-slate-900">
              <CalendarClock className="h-5 w-5 text-emerald-600" />
              D-Day 스케줄
            </h2>
            <button
              onClick={() => downloadIcs(project)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              캘린더 등록 (.ics 다운로드)
            </button>
          </div>
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
            아래 날짜는 앱 계산값입니다. 주말·공휴일 보정과 우선권 등 특수 사정은 반영되지 않았으니,
            최종 기한은 특허로에서 반드시 확인해 주세요.
          </p>
          <ul className="mt-3 space-y-2">
            {deadlines.map((d) => {
              const days = daysUntil(d.date);
              const overdue = !d.completed && !d.informational && days !== null && days < 0;
            const passedInfo = Boolean(d.informational) && days !== null && days < 0;
              return (
                <li
                  key={d.key}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                    overdue ? 'border-rose-200 bg-rose-50' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                      {d.label}
                      {d.warn && !d.completed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                          <AlertTriangle className="h-3 w-3" />
                          {d.warn}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatKDate(d.date)} · {d.description}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${
                      overdue ? 'bg-rose-600 text-white' : passedInfo ? 'bg-slate-500 text-white' : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {d.completed ? '완료' : passedInfo ? '공개 예정일 지남' : days === null ? '-' : ddayLabel(days)}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-500">
          출원일을 입력하면 출원료 납부 기한 · 18개월 공개일 · 3년 심사청구 마감일이 자동 계산됩니다.
        </section>
      )}
    </div>
  );
}
