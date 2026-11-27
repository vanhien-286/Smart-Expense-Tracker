export function getExpensesForBudget(budget, expenses = []) {
  return expenses
    .filter((expense) => budget.categoryId == null || expense.categoryId === budget.categoryId)
    .sort((left, right) => right.date.localeCompare(left.date) || right.id - left.id)
}

export function getSpentForBudget(budget, expenses = []) {
  return getExpensesForBudget(budget, expenses)
    .reduce((total, expense) => total + (Number(expense.amount) || 0), 0)
}

export function summarizeBudgets(budgets = [], expenses = []) {
  const overallBudget = budgets.find((budget) => budget.categoryId == null) ?? null
  const categoryBudgets = budgets.filter((budget) => budget.categoryId != null)
  const categoryBudgetTotal = categoryBudgets.reduce(
    (total, budget) => total + (Number(budget.amount) || 0),
    0,
  )

  return {
    overallBudget,
    categoryBudgets,
    categoryBudgetTotal,
    totalSpent: expenses.reduce((total, expense) => total + (Number(expense.amount) || 0), 0),
    unallocatedAmount: overallBudget
      ? Number(overallBudget.amount) - categoryBudgetTotal
      : null,
  }
}
