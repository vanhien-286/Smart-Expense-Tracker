import { useState } from 'react'
import './ExpenseFilters.css'

const EMPTY_FILTERS = {
  month: '',
  categoryId: '',
  search: '',
}

export default function ExpenseFilters({
  categories = [],
  filters = EMPTY_FILTERS,
  isLoading = false,
  onApply,
  onReset,
}) {
  const [draft, setDraft] = useState(filters)

  function handleChange(event) {
    const { name, value } = event.target
    setDraft((current) => ({ ...current, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onApply(draft)
  }

  function handleReset() {
    setDraft(EMPTY_FILTERS)
    onReset()
  }

  return (
    <form className="expense-filters" onSubmit={handleSubmit}>
      <label>
        Tháng
        <input
          name="month"
          type="month"
          value={draft.month}
          onChange={handleChange}
        />
      </label>

      <label>
        Danh mục
        <select
          name="categoryId"
          value={draft.categoryId}
          onChange={handleChange}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.icon} {category.name}
            </option>
          ))}
        </select>
      </label>

      <label className="expense-search">
        Tìm kiếm
        <input
          name="search"
          type="search"
          value={draft.search}
          onChange={handleChange}
          placeholder="Mô tả hoặc cửa hàng"
        />
      </label>

      <div className="expense-filter-actions">
        <button type="submit" disabled={isLoading}>
          Lọc
        </button>
        <button
          type="button"
          className="secondary"
          onClick={handleReset}
          disabled={isLoading}
        >
          Xóa lọc
        </button>
      </div>
    </form>
  )
}
