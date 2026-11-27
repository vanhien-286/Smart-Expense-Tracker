import { getExpensesForBudget } from '../budgetUtils'
import './BudgetExpenseDetails.css'

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)
}

function formatDate(value) {
  return new Intl.DateTimeFormat('vi-VN').format(new Date(`${value}T00:00:00`))
}

export default function BudgetExpenseDetails({ budget, expenses = [], error = '' }) {
  if (error) return null

  const matchingExpenses = getExpensesForBudget(budget, expenses)
  if (matchingExpenses.length === 0) return null

  return (
    <details className="budget-expense-details">
      <summary>Xem {matchingExpenses.length} khoản chi</summary>
      <ul>
        {matchingExpenses.map((expense) => (
          <li key={expense.id}>
            <span className="budget-expense-info">
              <strong>{expense.description}</strong>
              <small>
                {formatDate(expense.date)}
                {expense.categoryName ? ` · ${expense.categoryName}` : ''}
                {expense.merchant ? ` · ${expense.merchant}` : ''}
              </small>
            </span>
            <strong className="budget-expense-amount">−{formatCurrency(expense.amount)}</strong>
          </li>
        ))}
      </ul>
    </details>
  )
}
