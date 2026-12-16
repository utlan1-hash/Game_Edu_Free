import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-6 text-center">
          <div className="max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h1 className="text-xl font-bold text-slate-900">Đã xảy ra lỗi hiển thị</h1>
            <p className="text-sm text-slate-600">
              Trình duyệt gặp sự cố khi tải trang. Thầy cô có thể tải lại trang để khôi phục.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-bold text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
