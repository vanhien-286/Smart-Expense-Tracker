import { Link } from 'react-router-dom'
import { getSpentForBudget, summarizeBudgets } from '../budgetUtils'
import BudgetExpenseDetails from './BudgetExpenseDetails'

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)
}

function formatMonth(month, year) {
  return `tháng ${month}/${year}`
}

function getBudgetLink(month, year) {
  return `/budgets?month=${year}-${String(month).padStart(2, '0')}`
}

function getProgress(spent, limit) {
  return limit > 0 ? Math.round((spent / limit) * 100) : 0
}

export default function BudgetOverview({
  budgets = [],
  expenses = [],
  month,
  year,
  isLoading = false,
  budgetError = '',
  expenseError = '',
  onRetry,
}) {
  const summary = summarizeBudgets(budgets, expenses)

  return (
    <section className="expenses-panel expense-budget-panel" aria-labelledby="expense-budget-heading">
      <div className="expenses-panel-heading">
        <div>
          <h2 id="expense-budget-heading">Ngân sách {formatMonth(month, year)}</h2>
          <p>Hạn mức danh mục nằm trong ngân sách tổng, không cộng thêm vào tổng tháng.</p>
        </div>
        <Link className="expense-budget-manage" to={getBudgetLink(month, year)}>Quản lý ngân sách</Link>
      </div>

      {isLoading ? (
        <p className="expense-budget-state">Đang tải ngân sách tháng...</p>
      ) : budgetError ? (
        <div className="expense-budget-error" role="alert">
          {budgetError}
          <button type="button" onClick={onRetry}>Thử lại</button>
        </div>
      ) : budgets.length === 0 ? (
        <p className="expense-budget-state">
          Chưa có ngân sách {formatMonth(month, year)}.{' '}
          <Link to={getBudgetLink(month, year)}>Tạo ngân sách cho tháng này</Link>
        </p>
      ) : (
        <>
          {expenseError && (
            <p className="expense-budget-error" role="alert">
              Không thể tải chi tiêu để tính tiến độ: {expenseError}
            </p>
          )}

          {!summary.overallBudget && (
            <p className="expense-budget-notice" role="status">
              Chưa có hạn mức tổng tháng. Các ngân sách danh mục cũ (nếu có) vẫn được hiển thị riêng.
            </p>
          )}

          {summary.overallBudget && (
            <div className="expense-budget-total">
              <div className="expense-budget-total-heading">
                <div>
                  <strong>Hạn mức tổng tháng</strong>
                  <span>{formatCurrency(summary.overallBudget.amount)}</span>
                </div>
                <strong>
                  {expenseError ? '—' : `${getProgress(summary.totalSpent, summary.overallBudget.amount)}%`}
                </strong>
              </div>
              {!expenseError && (
                <>
                  <div className="expense-budget-progress" aria-label="Tiến độ chi tiêu toàn tháng">
                    <span
                      style={{
                        width: `${Math.min(getProgress(summary.totalSpent, summary.overallBudget.amount), 100)}%`,
                      }}
                    />
                  </div>
                  <p>
                    Đã chi {formatCurrency(summary.totalSpent)} · Còn lại{' '}
                    {formatCurrency(Number(summary.overallBudget.amount) - summary.totalSpent)}
                  </p>
                </>
              )}
              <small>
                Đã phân bổ {formatCurrency(summary.categoryBudgetTotal)} cho danh mục
                {' · '}Chưa phân bổ {formatCurrency(summary.unallocatedAmount)}
              </small>
              <BudgetExpenseDetails
                budget={summary.overallBudget}
                expenses={expenses}
                error={expenseError}
              />
            </div>
          )}

          {summary.categoryBudgets.length > 0 && (
            <div className="expense-budget-categories">
              {summary.categoryBudgets.map((budget) => {
                const spent = getSpentForBudget(budget, expenses)
                const progress = getProgress(spent, budget.amount)

                return (
                  <div className="expense-budget-category" key={budget.id}>
                    <div className="expense-budget-category-heading">
                      <strong>{budget.categoryName || 'Danh mục'}</strong>
                      <span>
                        {expenseError ? '—' : `${formatCurrency(spent)} / `}
                        {formatCurrency(budget.amount)}
                      </span>
                    </div>
                    {!expenseError && (
                      <div className="expense-budget-progress" aria-label={`Tiến độ ${budget.categoryName || 'danh mục'}`}>
                        <span style={{ width: `${Math.min(progress, 100)}%` }} />
                      </div>
                    )}
                    <BudgetExpenseDetails budget={budget} expenses={expenses} error={expenseError} />
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </section>
  )
}
