import { useEffect, useState } from 'react'
import ExpenseChart from './components/ExpenseChart'
import MonthlySummary from './components/MonthlySummary'
import RecentExpenses from './components/RecentExpenses'
import { DashboardApiError, getMonthlyExpenses } from './dashboardApi'
import { formatMonth } from './dashboardUtils'
import './dashboard.css'

function getCurrentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function getLoadError(error) {
  if (error instanceof DashboardApiError && error.status === 401) {
    return 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.'
  }
  if (error instanceof DashboardApiError && error.status === 403) {
    return 'Tài khoản hiện không có quyền xem dữ liệu này.'
  }
  if (error instanceof DashboardApiError) return error.message
  return 'Không thể tải dữ liệu tổng quan. Hãy kiểm tra kết nối API rồi thử lại.'
}

const EMPTY_SUMMARY = {
  items: [],
  totalCount: 0,
  totalAmount: 0,
}

export default function DashboardPage({ token, onLogin }) {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth)
  const [refreshKey, setRefreshKey] = useState(0)
  const [requestResult, setRequestResult] = useState({
    requestKey: '',
    summary: null,
    error: '',
  })
  const requestKey = token ? `${token}:${selectedMonth}:${refreshKey}` : ''
  const isLoading = Boolean(token) && requestResult.requestKey !== requestKey
  const summary = requestResult.requestKey === requestKey
    ? requestResult.summary ?? EMPTY_SUMMARY
    : EMPTY_SUMMARY
  const error = token
    ? requestResult.requestKey === requestKey
      ? requestResult.error
      : ''
    : 'Bạn cần đăng nhập để xem tổng quan chi tiêu.'

  useEffect(() => {
    if (!token) return undefined

    const controller = new AbortController()
    const [year, month] = selectedMonth.split('-').map(Number)

    getMonthlyExpenses(token, year, month, controller.signal)
      .then((data) => {
        setRequestResult({ requestKey, summary: data, error: '' })
      })
      .catch((loadError) => {
        if (loadError?.name !== 'AbortError') {
          setRequestResult({
            requestKey,
            summary: null,
            error: getLoadError(loadError),
          })
        }
      })

    return () => controller.abort()
  }, [requestKey, selectedMonth, token])

  function handleRetry() {
    setRefreshKey((current) => current + 1)
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">SMART EXPENSE TRACKER</p>
          <h1>Tổng quan</h1>
          <p className="dashboard-subtitle">
            Theo dõi tình hình chi tiêu của bạn theo tháng.
          </p>
        </div>

        <div className="dashboard-toolbar">
          <label className="dashboard-month-label" htmlFor="dashboard-month">
            Tháng
          </label>
          <input
            id="dashboard-month"
            className="dashboard-month-input"
            type="month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
          />
          <button
            className="dashboard-refresh"
            type="button"
            onClick={handleRetry}
            disabled={isLoading}
          >
            {isLoading ? 'Đang tải...' : 'Làm mới'}
          </button>
        </div>
      </header>

      {error && (
        <section className="dashboard-error" role="alert">
          <p>{error}</p>
          {error.includes('đăng nhập') && onLogin ? (
            <button type="button" onClick={onLogin}>Đăng nhập</button>
          ) : (
            <button type="button" onClick={handleRetry} disabled={isLoading}>
              Thử lại
            </button>
          )}
        </section>
      )}

      <MonthlySummary
        isLoading={isLoading}
        month={selectedMonth}
        totalAmount={summary.totalAmount}
        totalCount={summary.totalCount}
      />

      <div className="dashboard-grid">
        <section className="dashboard-panel dashboard-chart-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Chi tiêu theo danh mục</h2>
              <p>Phân bổ chi tiêu trong {formatMonth(selectedMonth)}</p>
            </div>
          </div>
          <ExpenseChart expenses={summary.items} isLoading={isLoading} />
        </section>

        <section className="dashboard-panel dashboard-recent-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Giao dịch gần đây</h2>
              <p>Khoản chi trong {formatMonth(selectedMonth)}</p>
            </div>
          </div>
          <RecentExpenses expenses={summary.items} isLoading={isLoading} />
        </section>
      </div>

      <footer className="dashboard-footer">
        <strong>Smart Expense Tracker</strong>
        <span>Theo dõi chi tiêu và xây dựng thói quen tài chính tốt hơn.</span>
      </footer>
    </main>
  )
}