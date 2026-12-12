import { useEffect, useState } from 'react';
import { KeyRound, X } from 'lucide-react';
import { getApiKey, setApiKey } from '@/lib/storage';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ApiKeyModal({ open, onClose }: Props) {
  const [value, setValue] = useState('');

  useEffect(() => {
    if (open) setValue(getApiKey());
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-emerald-600" />
            <h2 className="font-bold text-slate-900">OpenAI API 키 설정</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5 py-4 space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">
            API 키는 이 브라우저의 로컬 저장소에 저장됩니다. AI 기능을 사용할 때는
            API 키와 발명 메모·인터뷰 내용이 OpenAI로 전송됩니다. 공용 PC에서는
            사용하지 말고, OpenAI에서 사용 한도를 설정해 두는 것을 권장합니다.
          </p>
          <input
            type="password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="sk-..."
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          />
          <p className="text-xs text-slate-500">
            키를 입력하지 않으면 데모(모의) 모드로 동작합니다. 데모 모드에서는 미리 준비된 예시
            질문과 답변이 표시되어 언제든 워크플로를 체험할 수 있습니다.
          </p>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => {
                setApiKey('');
                onClose();
              }}
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              키 삭제 (데모 모드)
            </button>
            <button
              onClick={() => {
                setApiKey(value);
                onClose();
              }}
              className="rounded-xl px-4 py-2 text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
            >
              저장
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
