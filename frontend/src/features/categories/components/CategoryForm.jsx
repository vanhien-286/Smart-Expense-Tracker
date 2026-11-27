
import { useState } from 'react'
import './CategoryForm.css'

function getInitialForm(category) {
  return {
    name: category?.name || '',
    icon: category?.icon || '💰',
    color: category?.color || '#6366f1',
  }
}

export default function CategoryForm({
  category,
  isSubmitting = false,
  error = '',
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(
    () => getInitialForm(category)
  )

  const isEditing = Boolean(category)

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    onSubmit({
      name: form.name.trim(),
      icon: form.icon.trim(),
      color: form.color,
    })
  }

  return (
    <form
      className="category-form"
      onSubmit={handleSubmit}
    >
      <h2>
        {isEditing ? 'Sửa danh mục' : 'Tạo danh mục mới'}
      </h2>

      <p className="category-form-description">
        Đặt tên và chọn biểu tượng, màu sắc để dễ nhận biết danh mục.
      </p>

      <label
        className="category-form-field"
        htmlFor="category-name"
      >
        Tên danh mục

        <input
          id="category-name"
          name="name"
          type="text"
          value={form.name}
          onChange={handleChange}
          maxLength={100}
          placeholder="Ví dụ: Ăn uống"
          required
        />
      </label>

      <div className="category-form-options">
        <label
          className="category-form-field"
          htmlFor="category-icon"
        >
          Biểu tượng

          <input
            id="category-icon"
            name="icon"
            type="text"
            value={form.icon}
            onChange={handleChange}
            maxLength={10}
            placeholder="💰"
          />
        </label>

        <label
          className="category-form-field"
          htmlFor="category-color"
        >
          Màu sắc

          <span className="category-form-color-control">
            <input
              id="category-color"
              name="color"
              type="color"
              value={form.color}
              onChange={handleChange}
              aria-label="Chọn màu danh mục"
            />

            <span>{form.color.toUpperCase()}</span>
          </span>
        </label>
      </div>

      {error && (
        <p className="category-form-error" role="alert">
          {error}
        </p>
      )}

      <div className="category-form-actions">
        {isEditing && (
          <button
            className="category-form-cancel"
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Hủy
          </button>
        )}

        <button
          className="category-form-submit"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? 'Đang lưu...'
            : isEditing
              ? 'Lưu thay đổi'
              : 'Thêm danh mục'}
        </button>
      </div>
    </form>
  )
}
