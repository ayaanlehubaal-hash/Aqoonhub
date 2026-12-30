import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Khalad lama filaan ah ayaa dhacay.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('AqoonHub UI ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen bg-[#F5FBF4] dark:bg-[#0D1712] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-2xl p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE0B0] flex items-center justify-center mx-auto mb-5">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF] mb-2">
              Waxbaa si khaldan u socda
            </h1>
            <p className="text-sm text-[#4E5D53] dark:text-[#A3B8AC] leading-relaxed mb-6">
              Waan ka xunnahay, boggu wuu hakaday. Fadlan mar kale isku day ama dib u soo cusboonaysii si aad u sii wadato barashada.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#DCE6DC] dark:border-[#2A4236] text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Mar kale isku day
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Dib u soo celi bogga
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
