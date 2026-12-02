import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08101e] text-white flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#0f1d33] border border-emerald-400/30 rounded-xl p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-emerald-400 mb-3">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="text-lg font-bold text-white">Something went wrong</h2>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              A temporary issue interrupted the view. Your saved calculations and data remain intact.
            </p>
            <p className="text-xs font-mono text-slate-400 bg-[#08101e] border border-slate-800 rounded-lg p-3 mb-5 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-400 text-[#06281e] font-semibold text-sm hover:bg-emerald-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload BillionaireWatch
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
