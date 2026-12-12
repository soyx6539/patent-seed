import { useEffect, useState } from 'react';
import { Eye, EyeOff, ExternalLink, KeyRound, X } from 'lucide-react';
import {
  AI_PROVIDER_LABELS, DEFAULT_AI_MODELS, getAiProvider, getProviderApiKey,
  getProviderModel, setAiProvider, setProviderApiKey, setProviderModel,
  type AiProvider,
} from '@/lib/storage';

interface Props { open: boolean; onClose: () => void; onSaved?: () => void }

const PROVIDERS: AiProvider[] = ['openai', 'gemini'];
const INFO: Record<AiProvider, { company: string; placeholder: string; keyUrl: string; keyUrlLabel: string }> = {
  openai: { company: 'OpenAI', placeholder: 'sk-...', keyUrl: 'https://platform.openai.com/api-keys', keyUrlLabel: 'OpenAI에서 API 키 발급받기' },
  gemini: { company: 'Google', placeholder: 'AIza...', keyUrl: 'https://aistudio.google.com/apikey', keyUrlLabel: 'Google AI Studio에서 Gemini API 키 발급받기' },
};
const maskKey = (key: string) => (key ? `등록됨 (••••${key.slice(-4)})` : '등록된 키 없음');

export default function ApiKeyModal({ open, onClose, onSaved }: Props) {
  const [provider, setProvider] = useState<AiProvider>('openai');
  const [keys, setKeys] = useState<Record<AiProvider, string>>({ openai: '', gemini: '' });
  const [models, setModels] = useState<Record<AiProvider, string>>({ ...DEFAULT_AI_MODELS });
  const [savedKeys, setSavedKeys] = useState<Record<AiProvider, string>>({ openai: '', gemini: '' });
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (!open) return;
    const loaded = { openai: getProviderApiKey('openai'), gemini: getProviderApiKey('gemini') };
    setProvider(getAiProvider());
    setKeys(loaded);
    setSavedKeys(loaded);
    setModels({ openai: getProviderModel('openai'), gemini: getProviderModel('gemini') });
    setShowKey(false);
  }, [open]);

  if (!open) return null;
  const info = INFO[provider];

  const save = () => {
    for (const p of PROVIDERS) {
      setProviderApiKey(p, keys[p]);
      setProviderModel(p, models[p]);
    }
    setAiProvider(provider);
    onSaved?.();
    onClose();
  };
  const deleteSelectedKey = () => {
    setProviderApiKey(provider, '');
    setKeys((prev) => ({ ...prev, [provider]: '' }));
    setSavedKeys((prev) => ({ ...prev, [provider]: '' }));
    setShowKey(false);
    onSaved?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="api-key-modal-title"
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-emerald-600" />
            <h2 id="api-key-modal-title" className="font-bold text-slate-900">AI API 키 설정</h2>
          </div>
          <button onClick={onClose} aria-label="닫기" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-4 px-5 py-4">
          <div>
            <p className="text-xs font-bold text-slate-500">사용할 AI 제공자</p>
            <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label="AI 제공자 선택">
              {PROVIDERS.map((p) => (
                <button key={p} type="button" aria-pressed={provider === p}
                  onClick={() => { setProvider(p); setShowKey(false); }}
                  className={`rounded-lg px-3 py-2 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${provider === p ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                  {AI_PROVIDER_LABELS[p]}
                  <span className="mt-0.5 block text-[11px] font-medium text-slate-400">{savedKeys[p] ? '키 등록됨' : '키 없음'}</span>
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              현재 선택: <strong className="text-slate-700">{AI_PROVIDER_LABELS[provider]}</strong> · {maskKey(savedKeys[provider])}
            </p>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            API 키는 이 브라우저의 로컬 저장소에 평문으로 저장됩니다. AI 기능을 사용할 때는 API 키와
            발명 메모·인터뷰 내용이 {info.company}로 전송됩니다. 공용 PC에서는 사용하지 말고,{' '}
            {info.company}에서 사용 한도를 설정해 두는 것을 권장합니다.
          </p>
          <div>
            <label htmlFor="ai-api-key" className="text-xs font-bold text-slate-500">{AI_PROVIDER_LABELS[provider]} API 키</label>
            <div className="relative mt-1">
              <input id="ai-api-key" type={showKey ? 'text' : 'password'} autoComplete="off"
                value={keys[provider]}
                onChange={(e) => setKeys((prev) => ({ ...prev, [provider]: e.target.value }))}
                placeholder={info.placeholder}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 pr-11 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <button type="button" onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? 'API 키 숨기기' : 'API 키 보기'} aria-pressed={showKey}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600">
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <a href={info.keyUrl} target="_blank" rel="noopener noreferrer"
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline">
              {info.keyUrlLabel}<ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div>
            <label htmlFor="ai-model" className="text-xs font-bold text-slate-500">모델 이름</label>
            <input id="ai-model" type="text" autoComplete="off" value={models[provider]}
              onChange={(e) => setModels((prev) => ({ ...prev, [provider]: e.target.value }))}
              placeholder={DEFAULT_AI_MODELS[provider]}
              className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <p className="mt-1 text-xs text-slate-500">
              기본값은 {DEFAULT_AI_MODELS[provider]}입니다. 새 모델이 나오면 이름만 바꿔 사용할 수 있어요. 비워 두면 기본값을 씁니다.
            </p>
          </div>
          <p className="text-xs text-slate-500">
            선택한 제공자의 키를 입력하지 않으면 데모(모의) 모드로 동작합니다. 두 제공자의 키를 모두
            등록해 두고 필요할 때 바꿔 쓸 수 있으며, 키는 JSON 백업에 포함되지 않습니다.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <button onClick={deleteSelectedKey} disabled={!savedKeys[provider] && !keys[provider]}
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40">
              {AI_PROVIDER_LABELS[provider]} 키 삭제
            </button>
            <button onClick={save} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">저장</button>
          </div>
        </div>
      </div>
    </div>
  );
}
