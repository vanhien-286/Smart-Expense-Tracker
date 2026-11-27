const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5122'
).replace(/\/+$/, '')

export class CategoryApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'CategoryApiError'
    this.status = status
  }
}

function getErrorMessage(data, status) {
  if (Array.isArray(data)) {
    const messages = data.filter((message) => typeof message === 'string')
    if (messages.length) return messages.join(', ')
  }

  if (data && typeof data === 'object') {
    if (typeof data.message === 'string') return data.message
    if (typeof data.title === 'string') return data.title
    if (typeof data.detail === 'string') return data.detail
  }

  if (typeof data === 'string' && data.trim()) return data
  return `Yêu cầu API thất bại (${status})`
}

async function request(path, { method = 'GET', body, token, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })

  const responseText = await response.text()
  let data = null
  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      data = responseText
    }
  }

  if (!response.ok) {
    throw new CategoryApiError(getErrorMessage(data, response.status), response.status)
  }

  return data
}

export async function getCategories(token, signal) {
  return request('/api/categories', { token, signal })
}

export async function createCategory(category, token) {
  return request('/api/categories', {
    method: 'POST',
    body: category,
    token,
  })
}

export async function updateCategory(id, category, token) {
  return request(`/api/categories/${id}`, {
    method: 'PUT',
    body: category,
    token,
  })
}
export async function deleteCategory(id, token) {
  return request(`/api/categories/${id}`, {
    method: 'DELETE',
    token,
  })
}