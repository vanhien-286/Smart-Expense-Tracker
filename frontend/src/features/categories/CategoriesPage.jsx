import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/useAuth'
import CategoryForm from './components/CategoryForm'
import CategoryList from './components/CategoryList'
import {
  CategoryApiError,
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from './categoryApi'
import './CategoriesPage.css'

function getErrorMessage(error) {
  if (error instanceof CategoryApiError) {
    if (error.status === 401) return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
    if (error.status === 403) return 'Bạn không có quyền thực hiện thao tác này.'
    if (error.status === 404) return 'Không tìm thấy danh mục cần thao tác.'
    return error.message
  }

  if (error?.name === 'AbortError') return ''
  return 'Không thể kết nối tới máy chủ. Hãy kiểm tra API rồi thử lại.'
}

export default function CategoriesPage() {
  const { token } = useAuth()
  const [editingCategory, setEditingCategory] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [formError, setFormError] = useState('')
  const [actionError, setActionError] = useState('')
  const [message, setMessage] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [formVersion, setFormVersion] = useState(0)
  const requestKey = `${token}:${reloadKey}`
  const [loadResult, setLoadResult] = useState({
    requestKey: '',
    categories: [],
    error: '',
  })
  const isLoading = loadResult.requestKey !== requestKey
  const categories = isLoading ? [] : loadResult.categories
  const loadError = isLoading ? '' : loadResult.error

  useEffect(() => {
    const controller = new AbortController()

    getCategories(token, controller.signal)
      .then((data) => {
        setLoadResult({
          requestKey,
          categories: Array.isArray(data) ? data : [],
          error: '',
        })
      })
      .catch((error) => {
        if (error?.name !== 'AbortError') {
          setLoadResult({
            requestKey,
            categories: [],
            error: getErrorMessage(error),
          })
        }
      })

    return () => controller.abort()
  }, [requestKey, token])

  async function handleSubmit(categoryData) {
    setIsSaving(true)
    setFormError('')
    setActionError('')
    setMessage('')

    try {
      if (editingCategory) {
        const updatedCategory = await updateCategory(
          editingCategory.id,
          categoryData,
          token,
        )
        setLoadResult((current) => ({
          ...current,
          categories: current.categories.map((category) =>
            category.id === updatedCategory.id ? updatedCategory : category),
        }))
        setMessage('Đã cập nhật danh mục.')
      } else {
        const createdCategory = await createCategory(categoryData, token)
        setLoadResult((current) => ({
          ...current,
          categories: [...current.categories, createdCategory],
        }))
        setMessage('Đã thêm danh mục mới.')
      }

      setEditingCategory(null)
      setFormVersion((current) => current + 1)
    } catch (error) {
      setFormError(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  function handleEdit(category) {
    setEditingCategory(category)
    setFormError('')
    setActionError('')
    setMessage('')
  }

  function handleCancelEdit() {
    setEditingCategory(null)
    setFormError('')
  }

  async function handleDelete(category) {
    const confirmed = window.confirm(`Bạn có chắc muốn xóa danh mục "${category.name}"?`)
    if (!confirmed) return

    setDeletingId(category.id)
    setActionError('')
    setMessage('')

    try {
      await deleteCategory(category.id, token)
      setLoadResult((current) => ({
        ...current,
        categories: current.categories.filter((item) => item.id !== category.id),
      }))
      if (editingCategory?.id === category.id) setEditingCategory(null)
      setMessage('Đã xóa danh mục.')
    } catch (error) {
      setActionError(getErrorMessage(error))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="categories-page">
      <header className="categories-page-heading">
        <div>
          <h1>Danh mục</h1>
          <p>Quản lý các danh mục dùng để phân loại khoản chi.</p>
        </div>
        <span className="categories-count">{categories.length} danh mục</span>
      </header>

      {message && <p className="categories-page-message" role="status">{message}</p>}
      {actionError && (
        <p className="categories-page-error" role="alert">{actionError}</p>
      )}

      <div className="categories-page-grid">
        <section className="categories-panel" id="category-form">
          <CategoryForm
            key={`${editingCategory?.id ?? 'new'}:${formVersion}`}
            category={editingCategory}
            isSubmitting={isSaving}
            error={formError}
            onSubmit={handleSubmit}
            onCancel={handleCancelEdit}
          />
        </section>

        <section className="categories-panel" aria-labelledby="category-list-heading">
          <div className="categories-list-heading">
            <h2 id="category-list-heading">Tất cả danh mục</h2>
            <span>{categories.length} mục</span>
          </div>

          {isLoading ? (
            <p className="categories-loading" role="status">Đang tải danh mục...</p>
          ) : loadError ? (
            <div className="categories-page-error" role="alert">
              {loadError}
              <button type="button" onClick={() => setReloadKey((key) => key + 1)}>
                Thử lại
              </button>
            </div>
          ) : (
            <CategoryList
              categories={categories}
              onEdit={handleEdit}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          )}
        </section>
      </div>
    </main>
  )
}
