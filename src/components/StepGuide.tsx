import { Lightbulb, Target, ListChecks } from 'lucide-react';

const GUIDES = [
  { purpose:'아이디어를 잃어버리기 전에, 떠오른 그대로 적어 두는 단계예요.', now:'불편했던 상황과 해결 아이디어를 한 문단으로 적고, 모양이 떠오르면 스케치를 올려 주세요.', done:'메모가 10자 이상이거나 스케치가 1장 이상이면 완료로 표시돼요.', tip:'예: “한 손으로 도시락통을 열기 어려워, 누르면 잠금이 풀리는 버튼을 만들면 좋겠다.”' },
  { purpose:'작은 질문에 답하면서 발명의 구조와 동작을 구체화해요.', now:'질문에 짧게 답해 주세요. 모르면 건너뛰거나 “아직 모르겠어요”로 질문을 나눌 수 있어요.', done:'답변한 질문이 3개 이상이면 완료로 표시돼요.', tip:'완벽한 문장보다, 부품 이름과 움직이는 순서를 적는 게 더 도움이 돼요.' },
  { purpose:'비슷한 기존 기술이 있는지 KIPRIS에서 확인하고 차이점을 정리해요.', now:'검색식을 만들어 KIPRIS에서 검색하고, 비슷한 결과를 표에 적어 차이점을 남겨 주세요.', done:'검색식, 선행기술 표, 차별화 메모 중 하나가 있으면 완료로 표시돼요.', tip:'똑같은 게 있어도 포기하지 마세요. 다른 구조·효과가 청구항의 재료가 돼요.' },
  { purpose:'지금까지 정리한 내용을 명세서 초안 형태로 바꿔요.', now:'AI 초안을 만들거나 직접 채워 주세요. 빈 섹션은 기존 내용을 덮어쓰지 않아요.', done:'제목·요약·독립항·해결수단 중 3개 이상 채워지면 완료로 표시돼요.', tip:'초안은 시작점일 뿐이에요. 특허로 양식에 넣기 전에 꼭 직접 읽고 다듬어 주세요.' },
  { purpose:'특허로에서 직접 출원하고, 이후 기한을 놓치지 않게 관리해요.', now:'체크리스트를 따라 출원한 뒤 출원번호·출원일을 입력하고 납부·심사청구 완료를 표시해 주세요.', done:'출원 완료 상태이거나 출원일과 출원료 납부가 기록되면 완료로 표시돼요.', tip:'심사청구는 출원일로부터 3년 안에 해야 해요. 놓치면 취하 간주될 수 있어요.' },
];

export default function StepGuide({ step }: { step: number }) {
  const g = GUIDES[step] ?? GUIDES[0];
  return (
    <section aria-label="단계 안내" className="mb-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
      <p className="flex items-start gap-2 text-sm font-semibold text-slate-900"><Target className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{g.purpose}</p>
      <div className="mt-2 grid gap-2 text-xs leading-relaxed text-slate-600 sm:grid-cols-3">
        <p><strong className="text-slate-800">지금 할 일</strong><br />{g.now}</p>
        <p className="flex gap-1.5"><ListChecks className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /><span><strong className="text-slate-800">완료 기준</strong><br />{g.done}</span></p>
        <p className="flex gap-1.5"><Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" /><span><strong className="text-slate-800">팁</strong><br />{g.tip}</span></p>
      </div>
    </section>
  );
}
