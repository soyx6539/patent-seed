import type { AiConfig } from '@/lib/storage';
import { AI_PROVIDER_LABELS, DEFAULT_AI_MODELS } from '@/lib/storage';

export interface AiResult {
  text: string;
  mock: boolean;
}

export type { AiConfig };

type AiInput = AiConfig | string;

function normalizeConfig(input: AiInput): AiConfig {
  if (typeof input === 'string') {
    return { provider: 'openai', apiKey: input, model: DEFAULT_AI_MODELS.openai };
  }
  return {
    provider: input.provider === 'gemini' ? 'gemini' : 'openai',
    apiKey: input.apiKey ?? '',
    model: input.model?.trim() || DEFAULT_AI_MODELS[input.provider === 'gemini' ? 'gemini' : 'openai'],
  };
}

interface CallOptions {
  maxTokens: number;
  temperature: number;
  timeoutMs: number;
}

interface Message {
  role: string;
  content: string;
}

function systemPrompt(): string {
  return [
    '당신은 한국 특허 명세서 작성을 돕는 친절한 인터뷰어입니다.',
    '발명 아이디어가 막혀 있는 초보 발명자에게 한 번에 딱 하나의 작고 구체적인 질문을 한다.',
    '질문은 발명의 문제점, 구조, 동작 순서, 구체적 실시예 중 하나에 관한 것이어야 한다.',
    '질문은 반드시 하나의 문장으로 끝내고, 예시를 함께 제시해라.',
    '어떤 경우에도 법률 자문처럼 보이게 하지 마라.',
  ].join('\n');
}

const TRUNCATED_MESSAGE = 'AI 응답이 길이 제한으로 잘렸습니다. 기존 내용은 변경하지 않았습니다.';

function sanitizeErrorDetail(detail: string, apiKey: string): string {
  const withoutKey = apiKey ? detail.split(apiKey).join('[키 숨김]') : detail;
  return withoutKey.replace(/\s+/g, ' ').trim().slice(0, 200);
}

async function readErrorDetail(res: Response, apiKey: string): Promise<string> {
  const body = await res.text().catch(() => '');
  if (!body) return '';
  try {
    const json = JSON.parse(body) as { error?: { message?: unknown } };
    if (typeof json.error?.message === 'string') {
      return sanitizeErrorDetail(json.error.message, apiKey);
    }
  } catch {
    // Fall through to the raw body below.
  }
  return sanitizeErrorDetail(body, apiKey);
}

async function callOpenAI(
  config: AiConfig,
  messages: Message[],
  options: CallOptions,
  signal: AbortSignal,
): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      temperature: options.temperature,
      max_tokens: options.maxTokens,
    }),
  });
  if (!res.ok) {
    const detail = await readErrorDetail(res, config.apiKey);
    throw new Error(`OpenAI API 오류 (${res.status})${detail ? ` ${detail}` : ''}`);
  }
  const json = await res.json();
  if (json?.choices?.[0]?.finish_reason === 'length') {
    throw new Error(TRUNCATED_MESSAGE);
  }
  const text = json?.choices?.[0]?.message?.content;
  if (typeof text !== 'string' || !text.trim()) {
    throw new Error('OpenAI 응답이 비어 있습니다.');
  }
  return text.trim();
}

async function callGemini(
  config: AiConfig,
  messages: Message[],
  options: CallOptions,
  signal: AbortSignal,
): Promise<string> {
  const systemText = messages
    .filter((m) => m.role === 'system')
    .map((m) => m.content)
    .join('\n\n');
  const contents = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
  const body: Record<string, unknown> = {
    contents,
    generationConfig: {
      temperature: options.temperature,
      maxOutputTokens: options.maxTokens,
    },
  };
  if (systemText) {
    body.systemInstruction = { parts: [{ text: systemText }] };
  }
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent`,
    {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': config.apiKey,
      },
      body: JSON.stringify(body),
    },
  );
  if (!res.ok) {
    const detail = await readErrorDetail(res, config.apiKey);
    throw new Error(`Gemini API 오류 (${res.status})${detail ? ` ${detail}` : ''}`);
  }
  const json = await res.json();
  const blockReason = json?.promptFeedback?.blockReason;
  if (typeof blockReason === 'string' && blockReason) {
    throw new Error(`Gemini가 안전 정책으로 응답을 차단했습니다 (${blockReason}). 입력 내용을 바꿔 다시 시도해 주세요.`);
  }
  const candidate = json?.candidates?.[0];
  if (!candidate) {
    throw new Error('Gemini 응답이 비어 있습니다. 모델 이름과 API 키를 확인해 주세요.');
  }
  if (candidate.finishReason === 'MAX_TOKENS') {
    throw new Error(TRUNCATED_MESSAGE);
  }
  if (
    typeof candidate.finishReason === 'string' &&
    candidate.finishReason !== 'STOP' &&
    candidate.finishReason !== 'FINISH_REASON_UNSPECIFIED'
  ) {
    throw new Error(`Gemini 응답이 완료되지 않았습니다 (${candidate.finishReason}). 기존 내용은 변경하지 않았습니다.`);
  }
  const parts = candidate.content?.parts;
  const text = Array.isArray(parts)
    ? parts.map((part: { text?: unknown }) => (typeof part.text === 'string' ? part.text : '')).join('')
    : '';
  if (!text.trim()) {
    throw new Error('Gemini 응답이 비어 있습니다.');
  }
  return text.trim();
}

async function callAi(
  input: AiInput,
  messages: Message[],
  options: CallOptions,
): Promise<string> {
  const config = normalizeConfig(input);
  const controller = new AbortController();
  const timeout = globalThis.setTimeout(() => controller.abort(), options.timeoutMs);
  try {
    return config.provider === 'gemini'
      ? await callGemini(config, messages, options, controller.signal)
      : await callOpenAI(config, messages, options, controller.signal);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error(`${AI_PROVIDER_LABELS[config.provider]} 응답 시간이 초과됐습니다. 다시 시도해 주세요.`);
    }
    throw error;
  } finally {
    globalThis.clearTimeout(timeout);
  }
}

export async function askNextQuestion(
  aiConfig: AiInput,
  memo: string,
  history: { question: string; answer: string; skipped: boolean }[],
): Promise<AiResult> {
  if (!normalizeConfig(aiConfig).apiKey) return { text: mockQuestion(memo, history), mock: true };
  const messages: { role: string; content: string }[] = [
    { role: 'system', content: systemPrompt() },
    {
      role: 'user',
      content:
        `발명 메모: ${memo || '(아직 없음)'}\n\n지금까지의 질문과 답:\n` +
        history
          .map(
            (h) =>
              `Q: ${h.question}\nA: ${h.answer || '(건너뜀)'}`,
          )
          .join('\n') +
        '\n\n위 내용을 바탕으로 아직 다루지 않은 부분에 대한 다음 질문 하나만 출력해라. 질문 문장만 출력해라.',
    },
  ];
  try {
    return { text: await callAi(aiConfig, messages, { maxTokens: 500, temperature: 0.7, timeoutMs: 30_000 }), mock: false };
  } catch {
    return { text: `[임시 질문] ${mockQuestion(memo, history)}`, mock: true };
  }
}

export async function simplifyQuestion(
  aiConfig: AiInput,
  memo: string,
  question: string,
  history: { question: string; answer: string; skipped: boolean }[],
): Promise<AiResult> {
  if (!normalizeConfig(aiConfig).apiKey) return { text: mockSimplification(question), mock: true };
  const messages: { role: string; content: string }[] = [
    { role: 'system', content: systemPrompt() },
    {
      role: 'user',
      content:
        `발명 메모: ${memo || '(아직 없음)'}\n\n지금까지의 질문과 답:\n${history.map((h) => `Q: ${h.question}\nA: ${h.answer || '(건너뜀)'}`).join('\n')}\n\n직전 질문: ${question}\n\n이 질문이 어렵다고 느꼈다. 더 작은 선택형 질문이나 더 쉬운 질문 하나로 쪼개어 출력해라. 질문 문장만 출력해라.`,
    },
  ];
  try {
    return { text: await callAi(aiConfig, messages, { maxTokens: 500, temperature: 0.7, timeoutMs: 30_000 }), mock: false };
  } catch {
    return { text: `[임시 질문] ${mockSimplification(question)}`, mock: true };
  }
}

export async function generateDraft(
  aiConfig: AiInput,
  memo: string,
  interview: { category: string; question: string; answer: string; skipped: boolean }[],
  sketchLabels: string[],
): Promise<AiResult> {
  if (!normalizeConfig(aiConfig).apiKey) return { text: '', mock: true };
  const messages: { role: string; content: string }[] = [
    {
      role: 'system',
      content:
        '당신은 한국 특허 명세서 초안 작성 보조 AI입니다. 제공된 메모와 인터뷰 답변만을 근거로 작성하고, 없는 내용을 지어내지 마라.',
    },
    {
      role: 'user',
      content:
        `발명 메모: ${memo}\n\n인터뷰 내용:\n` +
        interview
          .map(
            (i) =>
              `[${i.category}] Q: ${i.question}\nA: ${i.skipped ? '(건너뜀 - 추가 확인 필요)' : i.answer}`,
          )
          .join('\n') +
        `\n\n업로드된 도면: ${sketchLabels.join(', ') || '(없음)'}\n\n` +
        '아래 형식으로 한국어 명세서 초안을 작성해라. 각 섹션 헤더를 그대로 사용해라.\n' +
        '## 발명의 명칭\n## 요약서\n## 청구범위\n(독립항 1과 종속항 2~3을 번호로)\n## 배경기술\n## 해결과제\n## 해결수단\n## 효과\n## 구체적 실시예\n## 도면의 간단한 설명',
    },
  ];
  const text = await callAi(aiConfig, messages, { maxTokens: 4000, temperature: 0.3, timeoutMs: 90_000 });
  return { text, mock: false };
}

export async function generateKiprisQueries(
  aiConfig: AiInput,
  memo: string,
): Promise<AiResult> {
  if (!normalizeConfig(aiConfig).apiKey) return { text: '', mock: true };
  const messages: { role: string; content: string }[] = [
    {
      role: 'system',
      content:
        '한국 특허 검색(KIPRIS)용 검색식을 만들어주는 도우미다. 연산자 규칙: 단어뒤 * 느낌표 절단(예: 도시락*), + 는 동일 필드 내 AND, 공백은 문장 내 포함, AND/OR/NOT 사용 가능. 각 줄에 검색식 하나씩만 출력해라.',
    },
    {
      role: 'user',
      content: `발명 메모: ${memo}\n\n위 발명과 유사한 선행기술을 찾기 위한 KIPRIS 검색식 3~5개를 한 줄씩 출력해라.`,
    },
  ];
  const text = await callAi(aiConfig, messages, { maxTokens: 800, temperature: 0.3, timeoutMs: 45_000 });
  return { text, mock: false };
}

function mockQuestion(
  memo: string,
  history: { question: string }[],
): string {
  const templates = [
    '이 발명을 만들게 된 계기가 된 불편함을 한 문장으로 적어주세요. (예: "매번 뚜껑이 잘 안 열려서 불편했어요")',
    '핵심 부품이나 구조는 어떤 것들이 있나요? (예: "뚜껑, 경사판, 스프링")',
    '사용자가 이 발명을 사용할 때 어떤 순서로 동작하나요? (예: "1. 버튼을 누른다 2. 뚜껑이 열린다")',
    '동일한 문제를 해결하려고 시도한 기존 제품이나 방법이 있나요? 어떤 점이 다른가요?',
    '이 발명이 있으면 사용자가 얻는 가장 큰 이점은 무엇인가요? (예: "한 손으로 3초 안에 열림")',
    '크기나 재질 등 구체적으로 정한 부분이 있나요? (예: "PP 재질, 500ml")',
    '만들 때 가장 어렵다고 생각되는 부분은 어디인가요?',
  ];
  const idx = history.length % templates.length;
  return templates[idx];
}

function mockSimplification(question: string): string {
  return `조금 쉽게 다시 물어볼게요. (${question}) 다음 중 지금 상황에 가까운 것은 어느 쪽인가요?\n1) 아직 아이디어가 구체화되지 않았어요\n2) 아이디어는 있는데 말로 설명하기 어려워요\n(해당 번호나 자유롭게 답해주세요)`;
}
