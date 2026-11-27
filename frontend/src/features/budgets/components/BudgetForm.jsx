import { useState } from 'react'
import './BudgetForm.css'

function getInitialForm(budget, month, year) {
  return {
    amount: budget ? String(budget.amount) : '',
    month: budget ? String(budget.month) : String(month),
    year: budget ? String(budget.year) : String(year),
    categoryId: budget?.categoryId ? String(budget.categoryId) : '',
    alertThresholdPercent: String(budget?.alertThresholdPercent || 80),
  }
}

export default function BudgetForm({
  budget,
  month,
  year,
  hasOverallBudget = false,
  categories = [],
  isLoadingCategories = false,
  categoryError = '',
  isSaving = false,
  error = '',
  onSubmit,
  onCancel,
  onRetryCategories,
}) {
  const [form, setForm] = useState(() => getInitialForm(budget, month, year))
  const isEditing = Boolean(budget)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit({
      amount: Number(form.amount),
      month: Number(form.month),
      year: Number(form.year),
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      alertThresholdPercent: Number(form.alertThresholdPercent),
    })
  }

  return (
    <form className="budget-form" onSubmit={handleSubmit}>
      <h2>{isEditing ? 'Sửa ngân sách' : 'Tạo ngân sách mới'}</h2>
      <p className="budget-form-description">
        {isEditing && budget.categoryId == null
          ? 'Bạn có thể tăng hoặc giảm hạn mức tổng. Hạn mức tổng không được thấp hơn tổng đã phân bổ cho danh mục.'
          : 'Đặt giới hạn chi cho toàn bộ tháng hoặc phân bổ một phần cho danh mục.'}
      </p>

      <label>
        Hạn mức (VND)
        <input
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          value={form.amount}
          onChange={handleChange}
          placeholder="Ví dụ: 3000000"
          required
        />
      </label>

      <div className="budget-form-row">
        <label>
          Tháng
          <select
            name="month"
            value={form.month}
            onChange={handleChange}
            disabled={isEditing}
            required
          >
            {Array.from({ length: 12 }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                Tháng {index + 1}
              </option>
            ))}
          </select>
        </label>

        <label>
          Năm
          <input
            name="year"
            type="number"
            min="2000"
            max="2100"
            value={form.year}
            onChange={handleChange}
            disabled={isEditing}
            required
          />
        </label>
      </div>

      <label>
        Danh mục
        <select
          name="categoryId"
          value={form.categoryId}
          onChange={handleChange}
          disabled={isEditing || !hasOverallBudget || isLoadingCategories || Boolean(categoryError)}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.icon} {category.name}
            </option>
          ))}
        </select>
      </label>

      {!isEditing && !hasOverallBudget && (
        <p className="budget-form-description">
          Hãy tạo ngân sách tổng tháng trước khi chia ngân sách cho danh mục.
        </p>
      )}

      {categoryError && (
        <p className="budget-form-error" role="alert">
          {categoryError}{' '}
          <button type="button" onClick={onRetryCategories}>Tải lại danh mục</button>
        </p>
      )}

      <label>
        Cảnh báo khi đã dùng
        <div className="budget-form-range">
          <input
            name="alertThresholdPercent"
            type="range"
            min="1"
            max="100"
            value={form.alertThresholdPercent}
            onChange={handleChange}
          />
          <strong>{form.alertThresholdPercent}%</strong>
        </div>
      </label>

      {error && <p className="budget-form-error" role="alert">{error}</p>}

      <div className="budget-form-actions">
        {isEditing && (
          <button type="button" className="secondary" onClick={onCancel} disabled={isSaving}>
            Hủy
          </button>
        )}
        <button type="submit" disabled={isSaving || isLoadingCategories}>
          {isSaving ? 'Đang lưu...' : isEditing ? 'Lưu thay đổi' : 'Thêm ngân sách'}
        </button>
      </div>
    </form>
  )
}
