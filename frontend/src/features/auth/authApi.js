const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5122'
).replace(/\/+$/, '')

export class AuthApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'AuthApiError'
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
    if (typeof data.title === 'string' && !data.errors) return data.title
    if (data.errors && typeof data.errors === 'object') {
      const messages = Object.values(data.errors)
        .flat()
        .filter((message) => typeof message === 'string')
      if (messages.length) return messages.join(', ')
    }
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
    throw new AuthApiError(getErrorMessage(data, response.status), response.status)
  }

  return data
}

function mapAuthResponse(data) {
  if (
    !data ||
    typeof data.token !== 'string' ||
    typeof data.email !== 'string' ||
    typeof data.fullName !== 'string'
  ) {
    throw new AuthApiError('API trả về thông tin đăng nhập không hợp lệ.', 502)
  }

  return {
    token: data.token,
    user: {
      email: data.email,
      fullName: data.fullName,
    },
  }
}

export async function registerUser({ email, password, fullName }) {
  const data = await request('/api/auth/register', {
    method: 'POST',
    body: { email, password, fullName },
  })
  return mapAuthResponse(data)
}

export async function loginUser({ email, password }) {
  const data = await request('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  })
  return mapAuthResponse(data)
}

export async function getCurrentUser(token, signal) {
  const data = await request('/api/auth/me', { token, signal })
  if (!data || typeof data.email !== 'string' || typeof data.name !== 'string') {
    throw new AuthApiError('API trả về thông tin tài khoản không hợp lệ.', 502)
  }

  return {
    id: data.id,
    email: data.email,
    fullName: data.name,
  }
}
