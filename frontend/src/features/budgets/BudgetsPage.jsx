import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../contexts/useAuth'
import { getCategories, CategoryApiError } from '../categories/categoryApi'
import { getMonthlyExpenses, DashboardApiError } from '../dashboard/dashboardApi'
import { BudgetError, createBudgets, deleteBudgets, getBudgets, updateBudgets } from './budgetApi'
import BudgetForm from './components/BudgetForm'
import BudgetList from './components/BudgetList'
import { summarizeBudgets } from './budgetUtils'
import './BudgetsPage.css'

function getCurrentMonth() {
  const now = new Date()
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  }
}

function getErrorMessage(error) {
  if (error?.status === 401) return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
  if (error?.status === 403) return 'Bạn không có quyền thực hiện thao tác này.'
  if (error instanceof BudgetError || error instanceof CategoryApiError || error instanceof DashboardApiError) {
    return error.message
  }
  if (error?.name === 'AbortError') return ''
  return 'Không thể kết nối tới máy chủ. Hãy kiểm tra API rồi thử lại.'
}

function formatMonth(month, year) {
  return `tháng ${month}/${year}`
}

export default function BudgetsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [initialMonth] = useState(() => {
    const requestedMonth = searchParams.get('month')
    const match = /^(\d{4})-(\d{2})$/.exec(requestedMonth || '')
    if (match && Number(match[2]) >= 1 && Number(match[2]) <= 12) {
      return { year: Number(match[1]), month: Number(match[2]) }
    }
    return getCurrentMonth()
  })
  const [selectedMonth, setSelectedMonth] = useState(String(initialMonth.month))
  const [selectedYear, setSelectedYear] = useState(String(initialMonth.year))
  const [selectedMonthValue, setSelectedMonthValue] = useState(
    `${initialMonth.year}-${String(initialMonth.month).padStart(2, '0')}`,
  )

  const [categories, setCategories] = useState([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(false)
  const [categoryError, setCategoryError] = useState('')
  const [categoryReloadKey, setCategoryReloadKey] = useState(0)

  const [editingBudget, setEditingBudget] = useState(null)
  const [formVersion, setFormVersion] = useState(0)
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [actionError, setActionError] = useState('')
  const [message, setMessage] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const [reloadKey, setReloadKey] = useState(0)
  const monthNumber = Number(selectedMonth)
  const yearNumber = Number(selectedYear)
  const requestKey = token
    ? JSON.stringify({ token, month: monthNumber, year: yearNumber, reloadKey })
    : ''
  const [budgetResult, setBudgetResult] = useState({ requestKey: '', data: [], error: '' })
  const [expenseResult, setExpenseResult] = useState({ requestKey: '', items: [], error: '' })

  const isLoadingBudgets = Boolean(token) && budgetResult.requestKey !== requestKey
  const budgets = budgetResult.requestKey === requestKey ? budgetResult.data : []
  const errorBudgets = budgetResult.requestKey === requestKey ? budgetResult.error : ''
  const expenses = expenseResult.requestKey === requestKey ? expenseResult.items : []
  const errorExpenses = expenseResult.requestKey === requestKey ? expenseResult.error : ''

  const handleRequestError = useCallback((error) => {
    if (error?.status === 401) {
      logout()
      navigate('/login', { replace: true })
      return true
    }
    return false
  }, [logout, navigate])

  useEffect(() => {
    if (!token) return undefined
    const controller = new AbortController()

    async function loadCategories() {
      setIsLoadingCategories(true)
      setCategoryError('')
      try {
        const data = await getCategories(token, controller.signal)
        setCategories(Array.isArray(data) ? data : [])
      } catch (error) {
        if (error?.name !== 'AbortError' && !handleRequestError(error)) {
          setCategoryError(getErrorMessage(error))
        }
      } finally {
        setIsLoadingCategories(false)
      }
    }

    loadCategories()
    return () => controller.abort()
  }, [categoryReloadKey, handleRequestError, token])

  useEffect(() => {
    if (!token) return undefined
    const controller = new AbortController()

    getBudgets(token, { month: monthNumber, year: yearNumber }, controller.signal)
      .then((data) => setBudgetResult({ requestKey, data, error: '' }))
      .catch((error) => {
        if (error?.name !== 'AbortError' && !handleRequestError(error)) {
          setBudgetResult({ requestKey, data: [], error: getErrorMessage(error) })
        }
      })

    getMonthlyExpenses(token, yearNumber, monthNumber, controller.signal)
      .then((data) => setExpenseResult({ requestKey, items: data.items, error: '' }))
      .catch((error) => {
        if (error?.name !== 'AbortError' && !handleRequestError(error)) {
          setExpenseResult({ requestKey, items: [], error: getErrorMessage(error) })
        }
      })

    return () => controller.abort()
  }, [handleRequestError, monthNumber, requestKey, token, yearNumber])

  function handleMonthChange(event) {
    const value = event.target.value
    setSelectedMonthValue(value)
    if (!value) return
    const [year, month] = value.split('-').map(Number)
    setSelectedYear(String(year))
    setSelectedMonth(String(month))
    setEditingBudget(null)
  }

  function handleEdit(budget) {
    setEditingBudget(budget)
    setFormError('')
    setActionError('')
    setMessage('')
  }

  function handleCancelEdit() {
    setEditingBudget(null)
    setFormError('')
  }

  async function handleSave(budgetData) {
    setIsSaving(true)
    setFormError('')
    setActionError('')
    setMessage('')

    try {
      if (editingBudget) {
        await updateBudgets(editingBudget.id, {
          amount: budgetData.amount,
          alertThresholdPercent: budgetData.alertThresholdPercent,
        }, token)
        setMessage('Đã cập nhật ngân sách.')
      } else {
        await createBudgets(budgetData, token)
        setMessage('Đã thêm ngân sách mới.')
      }
      setEditingBudget(null)
      setFormVersion((current) => current + 1)
      setReloadKey((current) => current + 1)
    } catch (error) {
      if (!handleRequestError(error)) setFormError(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(budget) {
    const name = budget.categoryName || 'Tổng chi tiêu'
    if (!window.confirm(`Bạn có chắc muốn xóa ngân sách "${name}"?`)) return

    setDeletingId(budget.id)
    setActionError('')
    setMessage('')
    try {
      await deleteBudgets(budget.id, token)
      if (editingBudget?.id === budget.id) setEditingBudget(null)
      setMessage('Đã xóa ngân sách.')
      setReloadKey((current) => current + 1)
    } catch (error) {
      if (!handleRequestError(error)) setActionError(getErrorMessage(error))
    } finally {
      setDeletingId(null)
    }
  }

  const { overallBudget, categoryBudgetTotal, totalSpent, unallocatedAmount } =
    summarizeBudgets(budgets, expenses)

  return (
    <main className="budgets-page">
      <header className="budgets-page-heading">
        <div>
          <p className="budgets-eyebrow">SMART EXPENSE TRACKER</p>
          <h1>Ngân sách</h1>
          <p>Kiểm soát giới hạn chi tiêu theo tháng và danh mục.</p>
        </div>
        <div className="budgets-month-control">
          <label htmlFor="budget-month">Tháng xem</label>
          <input
            id="budget-month"
            type="month"
            value={selectedMonthValue}
            onChange={handleMonthChange}
          />
        </div>
      </header>

      {!token && <p className="budgets-notice" role="alert">Bạn cần đăng nhập để quản lý ngân sách.</p>}
      {message && <p className="budgets-success" role="status">{message}</p>}
      {actionError && <p className="budgets-notice" role="alert">{actionError}</p>}

      <section className="budgets-summary" aria-label="Tóm tắt ngân sách">
        <div><span>Hạn mức tổng tháng</span><strong>{overallBudget ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(overallBudget.amount) : 'Chưa đặt'}</strong></div>
        <div><span>Đã chi trong {formatMonth(monthNumber, yearNumber)}</span><strong>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(totalSpent)}</strong></div>
        <div><span>Đã phân bổ danh mục</span><strong>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(categoryBudgetTotal)}</strong></div>
        <div><span>Chưa phân bổ</span><strong>{unallocatedAmount === null ? '—' : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(unallocatedAmount)}</strong></div>
      </section>

      <div className="budgets-grid">
        <section className="budgets-panel" aria-labelledby="budget-form-heading">
          <div id="budget-form-heading" className="budgets-panel-heading">
            <span>{editingBudget ? 'CHỈNH SỬA' : 'THÊM MỚI'}</span>
          </div>
          <BudgetForm
            key={`${editingBudget?.id ?? 'new'}:${monthNumber}:${yearNumber}:${formVersion}`}
            budget={editingBudget}
            month={monthNumber}
            year={yearNumber}
            hasOverallBudget={Boolean(overallBudget)}
            categories={categories}
            isLoadingCategories={isLoadingCategories}
            categoryError={categoryError}
            isSaving={isSaving}
            error={formError}
            onSubmit={handleSave}
            onCancel={handleCancelEdit}
            onRetryCategories={() => setCategoryReloadKey((key) => key + 1)}
          />
        </section>

        <section className="budgets-panel" aria-labelledby="budget-list-heading">
          <div className="budgets-list-heading">
            <div>
              <h2 id="budget-list-heading">Ngân sách {formatMonth(monthNumber, yearNumber)}</h2>
              <p>Theo dõi tiến độ chi tiêu theo từng giới hạn.</p>
            </div>
            <button type="button" onClick={() => setReloadKey((key) => key + 1)} disabled={isLoadingBudgets}>
              {isLoadingBudgets ? 'Đang tải...' : 'Làm mới'}
            </button>
          </div>
          <BudgetList
            budgets={budgets}
            expenses={expenses}
            isLoading={isLoadingBudgets}
            error={errorBudgets}
            expenseError={errorExpenses}
            deletingId={deletingId}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        </section>
      </div>
    </main>
  )
}