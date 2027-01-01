import React from 'react'

interface Props {
  zone?: string
  compact?: boolean
  onRecover?: () => void
  children: React.ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Lỗi hiển thị không mong muốn' }
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' })
    this.props.onRecover?.()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className={`rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-800 ${
            this.props.compact ? 'p-2.5' : 'm-4 p-4'
          }`}
        >
          <div className="font-bold">Sự cố tại khu vực: {this.props.zone || 'Ứng dụng'}</div>
          <div className="mt-1 opacity-80">{this.state.message}</div>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-2 cursor-pointer rounded-lg bg-rose-600 px-3 py-1 font-bold text-white hover:bg-rose-700"
          >
            Khôi phục vùng này
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
