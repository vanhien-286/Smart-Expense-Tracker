import { useEffect, useState } from 'react'
import { useAuth } from '../../../contexts/useAuth'
import BudgetOverview from '../../budgets/components/BudgetOverview'
import { BudgetError, getBudgets } from '../../budgets/budgetApi'
import { getMonthlyExpenses, DashboardApiError } from '../../dashboard/dashboardApi'
import { CategoryApiError, getCategories } from '../../categories/categoryApi'
import ExpenseFilters from '../components/ExpenseFilters'
import ExpenseForm from '../components/ExpenseForm'
import ExpenseList from '../components/ExpenseList'
import {
  createExpense,
  deleteExpense,
  ExpenseApiError,
  getExpenses,
  updateExpense,
} from '../expenseApi'
import './ExpensesPage.css'

const PAGE_SIZE = 20

const EMPTY_RESULT = {
  items: [],
  totalCount: 0,
  totalAmount: 0,
}

const EMPTY_FILTERS = {
  month: '',
  categoryId: '',
  search: '',
}

function getCurrentMonthValue() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function getErrorMessage(error) {
  if (error?.name === 'AbortError') return ''
  if (error?.status === 401) {
    return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
  }
  if (error?.status === 403) {
    return 'Bạn không có quyền thực hiện thao tác này.'
  }
  if (
    error instanceof ExpenseApiError
    || error instanceof CategoryApiError
    || error instanceof BudgetError
    || error instanceof DashboardApiError
  ) {
    return error.message
  }

  return 'Không thể kết nối tới máy chủ. Hãy kiểm tra API rồi thử lại.'
}

function buildExpenseQuery(filters, page) {
  const query = { page, pageSize: PAGE_SIZE }

  if (filters.month) {
    const [year, month] = filters.month.split('-').map(Number)
    query.year = year
    query.month = month
  }
  if (filters.categoryId) query.categoryId = Number(filters.categoryId)
  if (filters.search) query.search = filters.search

  return query
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)
}

export default function ExpensesPage() {
  const { token } = useAuth()

  // Categories are shared by the form and the filters.
  const [categoryReloadKey, setCategoryReloadKey] = useState(0)
  const [categoryResult, setCategoryResult] = useState({
    requestKey: '',
    categories: [],
    error: '',
  })
  const categoryRequestKey = token ? `${token}:${categoryReloadKey}` : ''
  const isLoadingCategories = Boolean(token)
    && categoryResult.requestKey !== categoryRequestKey
  const categories = categoryResult.requestKey === categoryRequestKey
    ? categoryResult.categories
    : []
  const categoryError = categoryResult.requestKey === categoryRequestKey
    ? categoryResult.error
    : ''

  // The page owns the selected expense; the form only displays and edits it.
  const [editingExpense, setEditingExpense] = useState(null)
  const [formVersion, setFormVersion] = useState(0)
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState('')

  // Filters and pagination determine which expense list the API returns.
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = token
    ? JSON.stringify({ token, filters, page, reloadKey })
    : ''
  const [expenseResult, setExpenseResult] = useState({
    requestKey: '',
    data: null,
    error: '',
  })
  const isLoading = Boolean(token) && expenseResult.requestKey !== requestKey
  const expenses = expenseResult.requestKey === requestKey
    ? expenseResult.data ?? EMPTY_RESULT
    : EMPTY_RESULT
  const loadError = expenseResult.requestKey === requestKey
    ? expenseResult.error
    : ''
  const [actionError, setActionError] = useState('')
  const [message, setMessage] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [budgetReloadKey, setBudgetReloadKey] = useState(0)
  const currentMonthValue = getCurrentMonthValue()
  const budgetMonthValue = filters.month || currentMonthValue
  const [budgetYear, budgetMonth] = budgetMonthValue.split('-').map(Number)
  const budgetRequestKey = token
    ? JSON.stringify({ token, budgetMonthValue, budgetReloadKey })
    : ''
  const [budgetResult, setBudgetResult] = useState({
    requestKey: '',
    budgets: [],
    expenses: [],
    budgetError: '',
    expenseError: '',
  })
  const isLoadingBudgets = Boolean(token) && budgetResult.requestKey !== budgetRequestKey
  const displayedBudgetResult = budgetResult.requestKey === budgetRequestKey
    ? budgetResult
    : { budgets: [], expenses: [], budgetError: '', expenseError: '' }

  const pageCount = Math.max(1, Math.ceil(expenses.totalCount / PAGE_SIZE))

  // Load categories once, and again only when the user asks to retry.
  useEffect(() => {
    if (!token) return undefined

    const controller = new AbortController()

    async function loadCategories() {
      try {
        const data = await getCategories(token, controller.signal)
        if (!Array.isArray(data)) {
          throw new ExpenseApiError('API danh mục trả về dữ liệu không hợp lệ.', 502)
        }
        setCategoryResult({
          requestKey: categoryRequestKey,
          categories: data,
          error: '',
        })
      } catch (error) {
        if (error?.name !== 'AbortError') {
          setCategoryResult({
            requestKey: categoryRequestKey,
            categories: [],
            error: getErrorMessage(error),
          })
        }
      }
    }

    loadCategories()
    return () => controller.abort()
  }, [categoryRequestKey, token])

  // Reload whenever the selected filters, page, or refresh key changes.
  useEffect(() => {
    if (!token) return undefined

    const controller = new AbortController()

    async function loadExpenses() {
      try {
        const result = await getExpenses(
          token,
          buildExpenseQuery(filters, page),
          controller.signal,
        )
        setExpenseResult({ requestKey, data: result, error: '' })
      } catch (error) {
        if (error?.name !== 'AbortError') {
          setExpenseResult({
            requestKey,
            data: null,
            error: getErrorMessage(error),
          })
        }
      }
    }

    loadExpenses()
    return () => controller.abort()
  }, [filters, page, requestKey, token])

  useEffect(() => {
    if (!token) return undefined

    const controller = new AbortController()

    async function loadBudgetOverview() {
      const [budgetResponse, expenseResponse] = await Promise.allSettled([
        getBudgets(token, { month: budgetMonth, year: budgetYear }, controller.signal),
        getMonthlyExpenses(token, budgetYear, budgetMonth, controller.signal),
      ])

      if (controller.signal.aborted) return

      setBudgetResult({
        requestKey: budgetRequestKey,
        budgets: budgetResponse.status === 'fulfilled' ? budgetResponse.value : [],
        expenses: expenseResponse.status === 'fulfilled' ? expenseResponse.value.items : [],
        budgetError: budgetResponse.status === 'rejected'
          ? getErrorMessage(budgetResponse.reason)
          : '',
        expenseError: expenseResponse.status === 'rejected'
          ? getErrorMessage(expenseResponse.reason)
          : '',
      })
    }

    loadBudgetOverview()
    return () => controller.abort()
  }, [budgetMonth, budgetRequestKey, budgetYear, token])

  function handleApplyFilters(nextFilters) {
    setFilters({
      month: nextFilters.month,
      categoryId: nextFilters.categoryId,
      search: nextFilters.search.trim(),
    })
    setPage(1)
    setMessage('')
  }

  function handleEdit(expense) {
    setEditingExpense(expense)
    setFormError('')
    setActionError('')
    setMessage('')
  }

  function handleCancelEdit() {
    setEditingExpense(null)
    setFormError('')
  }

  async function handleSave(expenseData) {
    setIsSaving(true)
    setFormError('')
    setActionError('')
    setMessage('')

    try {
      if (editingExpense) {
        await updateExpense(editingExpense.id, expenseData, token)
        setMessage('Đã cập nhật khoản chi.')
      } else {
        await createExpense(expenseData, token)
        setMessage('Đã thêm khoản chi mới.')
      }

      setEditingExpense(null)
      setFormVersion((currentVersion) => currentVersion + 1)
      setPage(1)
      setReloadKey((currentKey) => currentKey + 1)
      setBudgetReloadKey((currentKey) => currentKey + 1)
    } catch (error) {
      setFormError(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(expense) {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa khoản chi "${expense.description}" không?`,
    )
    if (!confirmed) return

    setDeletingId(expense.id)
    setActionError('')
    setMessage('')

    try {
      await deleteExpense(expense.id, token)
      setMessage('Đã xóa khoản chi.')
      setBudgetReloadKey((currentKey) => currentKey + 1)

      if (editingExpense?.id === expense.id) {
        setEditingExpense(null)
        setFormError('')
      }
      if (expenses.items.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1)
      }

      setReloadKey((currentKey) => currentKey + 1)
    } catch (error) {
      setActionError(getErrorMessage(error))
    } finally {
      setDeletingId(null)
    }
  }

  function handleRetryExpenses() {
    setReloadKey((currentKey) => currentKey + 1)
  }

  return (
    <main className="expenses-page">
      {/* Part 1: page title and total for the current filter. */}
      <header className="expenses-page-heading">
        <div>
          <p className="expenses-eyebrow">SMART EXPENSE TRACKER</p>
          <h1>Chi tiêu</h1>
          <p className="expenses-subtitle">
            Thêm, tìm kiếm và quản lý các khoản chi của bạn.
          </p>
        </div>
        <div className="expenses-summary" aria-live="polite">
          <span>{expenses.totalCount} khoản chi</span>
          <strong>{formatCurrency(expenses.totalAmount)}</strong>
          <small>Tổng của toàn bộ kết quả lọc</small>
        </div>
      </header>

      {!token && (
        <p className="expenses-page-error" role="alert">
          Bạn cần đăng nhập để quản lý khoản chi.
        </p>
      )}
      {message && <p className="expenses-success" role="status">{message}</p>}
      {actionError && (
        <p className="expenses-page-error" role="alert">{actionError}</p>
      )}

      {token && (
        <BudgetOverview
          budgets={displayedBudgetResult.budgets}
          expenses={displayedBudgetResult.expenses}
          month={budgetMonth}
          year={budgetYear}
          isLoading={isLoadingBudgets}
          budgetError={displayedBudgetResult.budgetError}
          expenseError={displayedBudgetResult.expenseError}
          onRetry={() => setBudgetReloadKey((key) => key + 1)}
        />
      )}

      {/* Part 2: the page decides create vs. update; the form only collects fields. */}
      <section className="expenses-panel" aria-labelledby="expense-form-heading">
        <div className="expenses-panel-heading">
          <h2 id="expense-form-heading">
            {editingExpense ? 'Sửa khoản chi' : 'Thêm khoản chi'}
          </h2>
        </div>
        <ExpenseForm
          key={`${editingExpense?.id ?? 'new'}:${formVersion}`}
          categories={categories}
          categoryError={categoryError}
          isLoadingCategories={isLoadingCategories}
          expense={editingExpense}
          isSaving={isSaving}
          error={formError}
          onSubmit={handleSave}
          onCancel={handleCancelEdit}
          onRetryCategories={() => setCategoryReloadKey((key) => key + 1)}
        />
      </section>

      {/* Part 3: filters and list share the same query state and pagination. */}
      <section className="expenses-panel" aria-labelledby="expense-list-heading">
        <div className="expenses-panel-heading">
          <div>
            <h2 id="expense-list-heading">Danh sách khoản chi</h2>
            <p>Lọc theo tháng, danh mục hoặc nội dung.</p>
          </div>
          <button
            className="expenses-refresh-button"
            type="button"
            onClick={handleRetryExpenses}
            disabled={isLoading || !token}
          >
            {isLoading ? 'Đang tải...' : 'Làm mới'}
          </button>
        </div>

        <ExpenseFilters
          key={JSON.stringify(filters)}
          categories={categories}
          filters={filters}
          isLoading={isLoading}
          onApply={handleApplyFilters}
          onReset={() => handleApplyFilters(EMPTY_FILTERS)}
        />

        <ExpenseList
          expenses={expenses.items}
          isLoading={isLoading}
          error={loadError}
          totalCount={expenses.totalCount}
          page={page}
          pageCount={pageCount}
          deletingId={deletingId}
          isSaving={isSaving}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onRetry={handleRetryExpenses}
          onPageChange={setPage}
        />
      </section>
    </main>
  )
}
