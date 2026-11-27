import { formatCurrency, formatDate } from '../dashboardUtils'

export default function RecentExpenses({ expenses = [], isLoading = false }) {
  if (isLoading) {
    return <p className="dashboard-muted">Đang tải giao dịch...</p>
  }

  const recentExpenses = [...expenses]
    .sort((a, b) => {
      const byDate = b.date.localeCompare(a.date)
      return byDate || b.id - a.id
    })
    .slice(0, 6)

  if (recentExpenses.length === 0) {
    return (
      <div className="dashboard-empty">
        <span aria-hidden="true">🧾</span>
        <p>Tháng này chưa có giao dịch nào.</p>
      </div>
    )
  }

  return (
    <ul className="recent-expense-list">
      {recentExpenses.map((expense) => {
        const color = /^#[\da-f]{6}$/i.test(expense.categoryColor || '')
          ? expense.categoryColor
          : '#64748b'

        return (
          <li className="recent-expense-item" key={expense.id}>
            <span
              className="recent-expense-icon"
              style={{ backgroundColor: `${color}20` }}
              aria-hidden="true"
            >
              {expense.categoryIcon || '📦'}
            </span>
            <span className="recent-expense-description">
              <strong>{expense.description}</strong>
              <small>
                {expense.categoryName || 'Khác'} · {formatDate(expense.date)}
              </small>
            </span>
            <strong className="recent-expense-amount">
              −{formatCurrency(expense.amount)}
            </strong>
          </li>
        )
      })}
    </ul>
  )
}