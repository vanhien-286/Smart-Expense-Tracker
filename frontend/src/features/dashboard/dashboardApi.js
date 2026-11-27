const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5122'
).replace(/\/+$/, '')

const PAGE_SIZE = 100
const MAX_PARALLEL_PAGES = 5

export class DashboardApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'DashboardApiError'
    this.status = status
  }
}

function getErrorMessage(data, status) {
  if (Array.isArray(data)) {
    return data.filter((message) => typeof message === 'string').join(', ')
  }

  if (data && typeof data === 'object') {
    if (typeof data.message === 'string') return data.message
    if (typeof data.title === 'string') return data.title
  }
  if (typeof data === 'string' && data.trim()) return data

  return `Yêu cầu API thất bại (${status})`
}

async function getExpensesPage(token, year, month, page, signal) {
  const query = new URLSearchParams({
    year: String(year),
    month: String(month),
    page: String(page),
    pageSize: String(PAGE_SIZE),
  })

  const response = await fetch(`${API_BASE_URL}/api/expenses?${query}`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    signal,
  })

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    throw new DashboardApiError(getErrorMessage(data, response.status), response.status)
  }

  if (
    !data ||
    !Array.isArray(data.items) ||
    !Number.isFinite(Number(data.totalCount)) ||
    !Number.isFinite(Number(data.totalAmount))
  ) {
    throw new DashboardApiError('API trả về dữ liệu chi tiêu không hợp lệ.', 502)
  }

  return data
}

export async function getMonthlyExpenses(token, year, month, signal) {
  const firstPage = await getExpensesPage(token, year, month, 1, signal)
  const pageCount = Math.ceil(firstPage.totalCount / PAGE_SIZE)
  const items = [...firstPage.items]

  for (let firstPageNumber = 2; firstPageNumber <= pageCount; firstPageNumber += MAX_PARALLEL_PAGES) {
    const pageNumbers = Array.from(
      { length: Math.min(MAX_PARALLEL_PAGES, pageCount - firstPageNumber + 1) },
      (_, index) => firstPageNumber + index,
    )
    const pages = await Promise.all(
      pageNumbers.map((page) => getExpensesPage(token, year, month, page, signal)),
    )
    pages.forEach((page) => items.push(...page.items))
  }

  return {
    items,
    totalCount: firstPage.totalCount,
    totalAmount: Number(firstPage.totalAmount) || 0,
  }
}
