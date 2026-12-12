import { Component, type ErrorInfo, type ReactNode } from 'react';
import { clearStoredData, downloadRawBackup } from '@/lib/storage';

interface Props { children: ReactNode }
interface State { hasError: boolean }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('PatentSeed 렌더링 오류', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <section className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
          <h1 className="text-lg font-bold text-slate-900">데이터를 표시하는 중 문제가 발생했어요</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            먼저 원본 백업을 내려받아 보관해 주세요. 초기화를 선택하면 이 브라우저에 저장된
            프로젝트 데이터가 삭제됩니다.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <button
              onClick={downloadRawBackup}
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              원본 백업 다운로드
            </button>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              다시 시도
            </button>
            <button
              onClick={() => {
                if (window.confirm('저장된 프로젝트 데이터를 삭제하고 새로 시작할까요?')) {
                  clearStoredData();
                  window.location.reload();
                }
              }}
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
            >
              데이터 초기화 후 새로고침
            </button>
          </div>
        </section>
      </main>
    );
  }
}
