import { useEffect, useRef, useState } from 'react';
import { Bot, HelpCircle, SkipForward, Send, Loader2, MessageSquarePlus, Sparkles } from 'lucide-react';
import type { InterviewCategory, InterviewQA, Project } from '@/types';
import { askNextQuestion, simplifyQuestion, type AiConfig } from '@/lib/ai';

interface Props {
  project: Project;
  aiConfig: AiConfig;
  onChange: (patch: Partial<Project>) => void;
}

const CATEGORIES: InterviewCategory[] = ['문제', '구조', '동작', '실시예'];

export default function InterviewStep({ project, aiConfig, onChange }: Props) {
  const [current, setCurrent] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(project.interview.length > 0);
  const [simplifiedCurrent, setSimplifiedCurrent] = useState(false);
  const requestRef = useRef(0);
  const projectIdRef = useRef(project.id);
  projectIdRef.current = project.id;
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [project.interview.length, current, loading]);

  const startOrNext = async (history: InterviewQA[] = project.interview) => {
    const requestId = ++requestRef.current;
    const projectId = project.id;
    setLoading(true);
    try {
      const res = await askNextQuestion(
        aiConfig,
        project.memo,
        history.map((i) => ({
          question: i.question,
          answer: i.answer,
          skipped: i.skipped,
        })),
      );
      if (requestRef.current !== requestId || projectIdRef.current !== projectId) return;
      setCurrent(res.text);
      setSimplifiedCurrent(false);
      setStarted(true);
    } finally {
      if (requestRef.current === requestId) setLoading(false);
    }
  };

  const submitAnswer = () => {
    if (!current.trim() || !answer.trim() || loading) return;
    const qa: InterviewQA = {
      id: crypto.randomUUID(),
      category: guessCategory(project.interview.length),
      question: current,
      answer: answer.trim(),
      skipped: false,
      simplified: simplifiedCurrent,
    };
    const nextInterview = [...project.interview, qa];
    onChange({ interview: nextInterview });
    setCurrent('');
    setAnswer('');
    void startOrNext(nextInterview);
  };

  const onDontKnow = async () => {
    if (!current.trim() || loading) return;
    const requestId = ++requestRef.current;
    const projectId = project.id;
    setLoading(true);
    try {
      const res = await simplifyQuestion(
        aiConfig,
        project.memo,
        current,
        project.interview.map((i) => ({
          question: i.question,
          answer: i.answer,
          skipped: i.skipped,
        })),
      );
      if (requestRef.current !== requestId || projectIdRef.current !== projectId) return;
      setCurrent(res.text);
      setSimplifiedCurrent(true);
    } finally {
      if (requestRef.current === requestId) setLoading(false);
    }
  };

  const onSkip = () => {
    if (!current.trim() || loading) return;
    const qa: InterviewQA = {
      id: crypto.randomUUID(),
      category: guessCategory(project.interview.length),
      question: current,
      answer: '',
      skipped: true,
      simplified: simplifiedCurrent,
    };
    const nextInterview = [...project.interview, qa];
    onChange({ interview: nextInterview });
    setCurrent('');
    setAnswer('');
    void startOrNext(nextInterview);
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-slate-900">
          <Bot className="h-5 w-5 text-emerald-600" />
          1:1 작은 질문 인터뷰
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          AI가 한 번에 하나씩 작은 질문을 물어봅니다. 모르면 "아직 모르겠어요", 넘어가도 되면
          "건너뛰기"를 누르세요.
        </p>

        {!started ? (
          <button
            onClick={() => void startOrNext(project.interview)}
            disabled={loading}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            인터뷰 시작하기
          </button>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4">
              {loading ? (
                <p className="flex items-center gap-2 text-sm text-emerald-700">
                  <Loader2 className="h-4 w-4 animate-spin" /> 질문을 준비하고 있어요...
                </p>
              ) : (
                <p className="text-sm font-medium leading-relaxed text-emerald-900">{current}</p>
              )}
            </div>

            {!loading && current && (
              <>
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="여기에 답변을 적어주세요..."
                  rows={3}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={submitAnswer}
                    disabled={!answer.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" /> 답변하기
                  </button>
                  <button
                    onClick={() => void onDontKnow()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <HelpCircle className="h-4 w-4" /> 아직 모르겠어요
                  </button>
                  <button
                    onClick={onSkip}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100"
                  >
                    <SkipForward className="h-4 w-4" /> 건너뛰기
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {project.interview.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <MessageSquarePlus className="h-4 w-4 text-slate-400" />
            지금까지의 답변 ({project.interview.length})
          </h3>
          <ul className="mt-3 space-y-3">
            {project.interview.map((qa) => (
              <li key={qa.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-600">{qa.question}</p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      qa.skipped ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {qa.skipped ? '추가 확인 필요' : qa.category}
                  </span>
                </div>
                <p className="mt-1 text-sm whitespace-pre-wrap text-slate-800">
                  {qa.skipped ? '— 건너뜀 —' : qa.answer}
                </p>
                <button
                  onClick={() => {
                    const answer = window.prompt('답변 수정', qa.answer);
                    if (answer !== null) {
                      onChange({
                        interview: project.interview.map((x) =>
                          x.id === qa.id ? { ...x, answer, skipped: false } : x,
                        ),
                      });
                    }
                  }}
                  className="mt-1 text-[11px] text-slate-400 hover:text-emerald-600"
                >
                  수정
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function guessCategory(index: number): InterviewCategory {
  return CATEGORIES[index % CATEGORIES.length];
}
