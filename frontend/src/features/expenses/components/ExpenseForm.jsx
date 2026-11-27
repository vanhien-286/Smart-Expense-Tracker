import { useState } from 'react'
import './ExpenseForm.css'

function getToday() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function createEmptyForm() {
  return {
    amount: '',
    description: '',
    merchant: '',
    date: getToday(),
    categoryId: '',
  }
}

export default function ExpenseForm({
  categories = [],
  categoryError,
  isLoadingCategories,
  expense,
  isSaving,
  error,
  onSubmit,
  onCancel,
  onRetryCategories,
}) {
  const [form, setForm] = useState(() => {
    if (!expense) return createEmptyForm()

    return {
      amount: String(expense.amount),
      description: expense.description,
      merchant: expense.merchant ?? '',
      date: expense.date,
      categoryId: String(expense.categoryId),
    }
  })

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    onSubmit({
      amount: Number(form.amount),
      description: form.description.trim(),
      merchant: form.merchant.trim() || null,
      date: form.date,
      categoryId: Number(form.categoryId),
    })
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <label>
        Số tiền
        <input
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          value={form.amount}
          onChange={handleChange}
          placeholder="Ví dụ: 50000"
          required
        />
      </label>

      <label>
        Mô tả
        <input
          name="description"
          type="text"
          maxLength="300"
          value={form.description}
          onChange={handleChange}
          placeholder="Ví dụ: Ăn trưa"
          required
        />
      </label>

      <label>
        Cửa hàng (không bắt buộc)
        <input
          name="merchant"
          type="text"
          maxLength="150"
          value={form.merchant}
          onChange={handleChange}
          placeholder="Ví dụ: Cửa hàng ABC"
        />
      </label>

      <label>
        Ngày
        <input
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Danh mục
        <select
          name="categoryId"
          value={form.categoryId}
          onChange={handleChange}
          disabled={isLoadingCategories || Boolean(categoryError) || categories.length === 0}
          required
        >
          <option value="">Chọn danh mục</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.icon} {category.name}
            </option>
          ))}
        </select>
      </label>

      {categoryError && (
        <p className="expense-form-error" role="alert">
          {categoryError}{' '}
          <button type="button" onClick={onRetryCategories}>
            Tải lại danh mục
          </button>
        </p>
      )}
      {!isLoadingCategories && !categoryError && categories.length === 0 && (
        <p className="expense-form-error" role="status">
          Chưa có danh mục để chọn. Hãy tạo danh mục trước khi thêm khoản chi.
        </p>
      )}

      {error && <p className="expense-form-error" role="alert">{error}</p>}

      <div className="expense-form-actions">
        <button
          type="submit"
          disabled={isSaving || isLoadingCategories || Boolean(categoryError) || categories.length === 0}
        >
          {isSaving ? 'Đang lưu...' : expense ? 'Lưu thay đổi' : 'Thêm khoản chi'}
        </button>
        {expense && (
          <button
            type="button"
            className="secondary"
            onClick={onCancel}
            disabled={isSaving}
          >
            Hủy sửa
          </button>
        )}
      </div>
    </form>
  )
}