import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary zone="Ứng dụng Phiếu Học Tập Tiếng Việt 4">
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
)
