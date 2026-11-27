import './ExpenseList.css'

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0)
}

function formatDate(date) {
  if (!date) return ''

  // DateOnly comes from the API as YYYY-MM-DD. Use local midnight to avoid a timezone shift.
  return new Intl.DateTimeFormat('vi-VN').format(new Date(`${date}T00:00:00`))
}

export default function ExpenseList({
  expenses = [],
  isLoading = false,
  error = '',
  totalCount = 0,
  page = 1,
  pageCount = 1,
  deletingId = null,
  isSaving = false,
  onEdit,
  onDelete,
  onRetry,
  onPageChange,
}) {
  return (
    <>
      {error && (
        <div className="expense-list-error" role="alert">
          {error}
          <button type="button" onClick={onRetry}>
            Thử lại
          </button>
        </div>
      )}

      {isLoading ? (
        <p className="expenses-loading" role="status">Đang tải khoản chi...</p>
      ) : error ? null : expenses.length === 0 ? (
        <div className="expenses-empty">
          <span aria-hidden="true">🧾</span>
          <p>Không tìm thấy khoản chi nào.</p>
          <small>Thử thay đổi bộ lọc hoặc thêm khoản chi mới.</small>
        </div>
      ) : (
        <div className="expenses-table-wrap">
          <table className="expenses-table">
            <thead>
              <tr>
                <th scope="col">Ngày</th>
                <th scope="col">Khoản chi</th>
                <th scope="col">Danh mục</th>
                <th scope="col">Số tiền</th>
                <th scope="col">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id}>
                  <td>{formatDate(expense.date)}</td>
                  <td>
                    <strong>{expense.description}</strong>
                    {expense.merchant && <small>{expense.merchant}</small>}
                    {expense.isAutoCategorized && (
                      <small className="expense-auto-label">Tự động phân loại</small>
                    )}
                  </td>
                  <td>
                    <span className="expense-category">
                      <span aria-hidden="true">{expense.categoryIcon || '💰'}</span>
                      {expense.categoryName}
                    </span>
                  </td>
                  <td className="expense-amount">{formatCurrency(expense.amount)}</td>
                  <td>
                    <div className="expense-row-actions">
                      <button
                        type="button"
                        onClick={() => onEdit(expense)}
                        disabled={isSaving || deletingId !== null}
                        aria-label={`Sửa khoản chi ${expense.description}`}
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => onDelete(expense)}
                        disabled={isSaving || deletingId !== null}
                        aria-label={`Xóa khoản chi ${expense.description}`}
                      >
                        {deletingId === expense.id ? 'Đang xóa...' : 'Xóa'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!isLoading && !error && totalCount > 0 && (
        <nav className="expense-pagination" aria-label="Phân trang khoản chi">
          <button
            type="button"
            className="secondary"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            Trang trước
          </button>
          <span>Trang {page} / {pageCount}</span>
          <button
            type="button"
            className="secondary"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= pageCount}
          >
            Trang sau
          </button>
        </nav>
      )}
    </>
  )
}
