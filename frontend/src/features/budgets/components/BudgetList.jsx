import './BudgetList.css'
import { getSpentForBudget } from '../budgetUtils'
import BudgetExpenseDetails from './BudgetExpenseDetails'

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)
}

export default function BudgetList({
  budgets = [],
  expenses = [],
  isLoading = false,
  error = '',
  expenseError = '',
  deletingId = null,
  onEdit,
  onDelete,
  onRetry,
}) {
  if (isLoading) {
    return <p className="budget-list-state">Đang tải ngân sách...</p>
  }

  if (error) {
    return (
      <div className="budget-list-state budget-list-error" role="alert">
        {error}
        <button type="button" onClick={onRetry}>Thử lại</button>
      </div>
    )
  }

  if (budgets.length === 0) {
    return (
      <div className="budget-list-empty">
        <span aria-hidden="true">🎯</span>
        <p>Chưa có ngân sách nào trong tháng này.</p>
        <small>Hãy tạo một hạn mức ở biểu mẫu bên trái.</small>
      </div>
    )
  }

  return (
    <>
      {expenseError && (
        <p className="budget-list-expense-error" role="alert">
          Không thể tải chi tiêu tháng này: {expenseError}
        </p>
      )}
      <div className="budget-card-list">
        {budgets.map((budget) => {
        const spent = getSpentForBudget(budget, expenses)
        const amount = Number(budget.amount) || 0
        const ratio = amount > 0 ? Math.round((spent / amount) * 100) : 0
        const safeRatio = Math.min(ratio, 100)
        const status = ratio >= 100 ? 'over' : ratio >= budget.alertThresholdPercent ? 'warning' : 'safe'

          return (
          <article className={`budget-card ${status}`} key={budget.id}>
            <div className="budget-card-heading">
              <div>
                <span className="budget-card-icon" aria-hidden="true">
                  {budget.categoryId == null ? '◎' : '🏷️'}
                </span>
                <div>
                  <h3>{budget.categoryName || 'Tổng chi tiêu'}</h3>
                  <p>{budget.categoryId == null ? 'Ngân sách toàn tháng' : `Ngưỡng cảnh báo ${budget.alertThresholdPercent}%`}</p>
                </div>
              </div>
              <strong className="budget-card-percent">{ratio}%</strong>
            </div>

            <div className="budget-progress" aria-label={`Đã dùng ${ratio}% ngân sách`}>
              <span style={{ width: `${safeRatio}%` }} />
            </div>

            <div className="budget-card-values">
              <span><small>Đã chi</small><strong>{formatCurrency(spent)}</strong></span>
              <span><small>Còn lại</small><strong>{formatCurrency(Math.max(amount - spent, 0))}</strong></span>
              <span><small>Hạn mức</small><strong>{formatCurrency(amount)}</strong></span>
            </div>

            {ratio >= budget.alertThresholdPercent && (
              <p className="budget-card-alert" role="status">
                {ratio >= 100 ? 'Đã vượt hạn mức ngân sách.' : 'Bạn sắp đạt ngưỡng ngân sách.'}
              </p>
            )}

            <div className="budget-card-actions">
              <button type="button" onClick={() => onEdit(budget)}>Sửa</button>
              <button
                type="button"
                className="danger"
                onClick={() => onDelete(budget)}
                disabled={deletingId === budget.id}
              >
                {deletingId === budget.id ? 'Đang xóa...' : 'Xóa'}
              </button>
            </div>
            <BudgetExpenseDetails budget={budget} expenses={expenses} error={expenseError} />
          </article>
          )
        })}
      </div>
    </>
  )
}
