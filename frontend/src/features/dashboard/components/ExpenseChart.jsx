import { formatCurrency } from '../dashboardUtils'

const FALLBACK_COLOR = '#64748b'

function getSafeColor(color) {
  return typeof color === 'string' && /^#[\da-f]{6}$/i.test(color)
    ? color
    : FALLBACK_COLOR
}

function groupByCategory(expenses) {
  const categories = new Map()

  expenses.forEach((expense) => {
    const key = expense.categoryId ?? expense.categoryName ?? 'other'
    const current = categories.get(key) ?? {
      key,
      name: expense.categoryName || 'Khác',
      icon: expense.categoryIcon || '📦',
      color: getSafeColor(expense.categoryColor),
      amount: 0,
    }
    current.amount += Number(expense.amount) || 0
    categories.set(key, current)
  })

  return [...categories.values()].sort((a, b) => b.amount - a.amount)
}

export default function ExpenseChart({ expenses = [], isLoading = false }) {
  if (isLoading) {
    return <p className="dashboard-muted">Đang tổng hợp danh mục...</p>
  }

  const categories = groupByCategory(expenses)
  const total = categories.reduce((sum, category) => sum + category.amount, 0)

  if (categories.length === 0 || total === 0) {
    return (
      <div className="dashboard-empty">
        <span aria-hidden="true">📊</span>
        <p>Chưa có dữ liệu chi tiêu để phân loại.</p>
      </div>
    )
  }

  return (
    <div className="category-chart">
      {categories.map((category) => {
        const percentage = (category.amount / total) * 100

        return (
          <div className="category-chart-row" key={category.key}>
            <div className="category-chart-label">
              <span
                className="category-chart-icon"
                style={{ backgroundColor: `${category.color}20` }}
                aria-hidden="true"
              >
                {category.icon}
              </span>
              <span className="category-chart-name">{category.name}</span>
              <strong className="category-chart-amount">
                {formatCurrency(category.amount)}
              </strong>
            </div>
            <div className="category-chart-meter">
              <div
                className="category-chart-track"
                role="progressbar"
                aria-label={`${category.name}: ${percentage.toFixed(1)}%`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Number(percentage.toFixed(1))}
              >
                <span
                  className="category-chart-bar"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: category.color,
                  }}
                />
              </div>
              <span className="category-chart-percent">{percentage.toFixed(1)}%</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}