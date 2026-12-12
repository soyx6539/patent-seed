import { CalendarClock, Database, KeyRound, ListOrdered, ShieldAlert } from 'lucide-react';

const FLOW = [
  ['1. 메모 & 스케치','불편함과 아이디어를 적고 모양을 그려요.'],
  ['2. 작은 질문 인터뷰','질문에 답하며 구조·동작·실시예를 구체화해요.'],
  ['3. 선행기술 체크','KIPRIS에서 비슷한 기술을 찾고 차이점을 정리해요.'],
  ['4. 명세서 초안','AI 또는 직접 작성으로 명세서 초안을 만들어요.'],
  ['5. 셀프 출원 & 스케줄러','특허로에서 출원하고 출원료·공개·심사청구 기한을 관리해요.'],
];
export default function HelpView() {
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="flex items-center gap-2 text-lg font-extrabold text-slate-900"><ListOrdered className="h-5 w-5 text-emerald-600" />전체 흐름</h1>
        <ol className="mt-4 space-y-3">{FLOW.map(([t,d]) => <li key={t} className="rounded-xl bg-slate-50 p-3"><p className="text-sm font-bold text-slate-900">{t}</p><p className="mt-0.5 text-sm text-slate-600">{d}</p></li>)}</ol>
      </section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="flex items-center gap-2 font-bold text-amber-900"><Database className="h-5 w-5" />데이터는 이 브라우저에만 저장돼요</h2>
        <p className="mt-2 text-sm leading-relaxed text-amber-900">서버 동기화가 없어서 브라우저 데이터를 지우거나 기기를 바꾸면 프로젝트가 사라질 수 있어요. 홈이나 설정에서 JSON 백업을 주기적으로 내려받아 안전한 곳에 보관해 주세요. 백업 파일에는 발명 내용이 들어 있으니 공유에 주의하세요.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-slate-900"><KeyRound className="h-5 w-5 text-emerald-600" />API 키와 AI 사용</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">OpenAI와 Gemini 중 사용할 AI를 골라 API 키를 등록할 수 있어요. 인터뷰 질문, KIPRIS 검색식, 명세서 초안 생성 때 키와 발명 내용이 선택한 제공자(OpenAI 또는 Google)로 전송돼요. 두 키를 모두 등록해 두고 바꿔 쓸 수 있고, 모델 이름도 설정에서 바꿀 수 있어요. 키는 이 브라우저에 평문으로 저장되며 JSON 백업에는 포함되지 않으므로, 공용 PC에서는 사용 후 삭제하는 게 좋아요. 키가 없어도 데모 모드로 흐름을 체험할 수 있어요.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-slate-900"><CalendarClock className="h-5 w-5 text-emerald-600" />기한 안내</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-600">
          <li><strong>출원료 납부:</strong> 출원일 다음 날까지가 앱 계산 기한이에요.</li>
          <li><strong>18개월 출원공개:</strong> 출원일로부터 18개월 뒤 공개 예정일이에요. 행동 기한이 아니라 일정 안내예요.</li>
          <li><strong>3년 심사청구:</strong> 출원일로부터 3년 안에 청구해야 해요. 놓치면 취하 간주될 수 있어요.</li>
        </ul>
        <p className="mt-3 flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-relaxed text-rose-800"><ShieldAlert className="h-4 w-4 shrink-0" />앱 날짜는 주말·공휴일 보정과 우선권 등 특수 사정을 반영하지 않아요. 최종 기한은 특허로에서 반드시 확인해 주세요. 이 앱은 법률 자문이 아니에요.</p>
      </section>
    </div>
  );
}
