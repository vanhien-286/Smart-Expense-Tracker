import './CategoryList.css'

function getCategoryColor(color) {
  return typeof color === 'string' && /^#[\da-f]{6}$/i.test(color)
    ? color
    : '#64748b'
}

export default function CategoryList({
  categories = [],
  onEdit,
  onDelete,
  deletingId = null,
}) {
  if (categories.length === 0) {
    return (
      <div className="category-list-empty">
        <span className="category-list-empty-icon" aria-hidden="true">🏷️</span>
        <p>Chưa có danh mục nào.</p>
        <span>Các danh mục bạn tạo sẽ xuất hiện ở đây.</span>
      </div>
    )
  }

  return (
    <ul className="category-list">
      {categories.map((category) => {
        const isSystem = category.isSystem === true
        const color = getCategoryColor(category.color)
        const isDeleting = deletingId === category.id

        return (
          <li className="category-list-item" key={category.id}>
            <span
              className="category-list-icon"
              style={{
                color,
                backgroundColor: `${color}18`,
              }}
              aria-hidden="true"
            >
              {category.icon || '💰'}
            </span>

            <span className="category-list-details">
              <span className="category-list-name">{category.name}</span>
              <span className="category-list-meta">
                {isSystem ? 'Danh mục hệ thống' : 'Danh mục của bạn'}
              </span>
            </span>

            {isSystem ? (
              <span className="category-list-badge">Mặc định</span>
            ) : (
              <span className="category-list-actions">
                {onEdit && (
                  <button
                    className="category-list-action"
                    type="button"
                    onClick={() => onEdit(category)}
                    aria-label={`Sửa danh mục ${category.name}`}
                  >
                    Sửa
                  </button>
                )}
                {onDelete && (
                  <button
                    className="category-list-action danger"
                    type="button"
                    onClick={() => onDelete(category)}
                    disabled={isDeleting}
                    aria-label={`Xóa danh mục ${category.name}`}
                  >
                    {isDeleting ? 'Đang xóa...' : 'Xóa'}
                  </button>
                )}
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}