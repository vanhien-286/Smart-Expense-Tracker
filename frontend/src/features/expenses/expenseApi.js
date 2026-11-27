const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5122'
).replace(/\/+$/, '')

export class ExpenseApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ExpenseApiError'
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
    throw new ExpenseApiError(getErrorMessage(data, response.status), response.status)
  }

  return data
}

export async function getExpenses(token, query = {}, signal) {
  const queryString = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryString.set(key, String(value))
    }
  })

  const suffix = queryString.size > 0 ? `?${queryString.toString()}` : ''
  const data = await request(`/api/expenses${suffix}`, { token, signal })

  if (
    !data
    || !Array.isArray(data.items)
    || !Number.isFinite(Number(data.totalCount))
    || !Number.isFinite(Number(data.totalAmount))
  ) {
    throw new ExpenseApiError('API trả về danh sách khoản chi không hợp lệ.', 502)
  }

  return {
    ...data,
    totalCount: Number(data.totalCount),
    totalAmount: Number(data.totalAmount),
  }
}

export async function createExpense(expense, token) {
  return request('/api/expenses', {
    method: 'POST',
    body: expense,
    token,
  })
}

export async function updateExpense(id, expense, token) {
  return request(`/api/expenses/${id}`, {
    method: 'PUT',
    body: expense,
    token,
  })
}

export async function deleteExpense(id, token) {
  return request(`/api/expenses/${id}`, {
    method: 'DELETE',
    token,
  })
}
