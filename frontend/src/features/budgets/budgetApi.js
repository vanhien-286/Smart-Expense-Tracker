const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:5122'
).replace(/\/+$/, '');

export class BudgetError extends Error {
    constructor(message, status){
        super(message)
        this.name = 'BudgetError'
        this.status = status
    }
}

function getErrorMessage(data, status) {
    if(Array.isArray(data)) {
        const message = data.filter((message) => typeof message === 'string')
        if(message.length) return message.join(',')
    }

    if(data && typeof data === 'object'){
        if(typeof data.message === 'string') return data.message 
        if(typeof data.title === 'string') return data.title
        if(typeof data.detail === 'string') return data.detail
    }

    if(typeof data === 'string' && data.trim()) return data
    
    return `Yêu cầu API thất bại(${status})`
}

async function request(path, {method ='GET', body, token, signal} = {}) {
    const headers = {Accept: 'application/json'}
    if(body !== undefined) headers['Content-Type'] = 'application/json'
    if(token) headers.Authorization = `Bearer ${token}`

    const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal,
    })

    const responseText = await response.text()
    let data = null
    if(response){
        try {
            data = JSON.parse(responseText)
        } catch {
            data = responseText
        }
    }
    if(!response.ok) {
        throw new BudgetError(getErrorMessage(data, response.status), response.status)
    }
    return data
    
}

export async function getBudgets(token, { year, month } = {}, signal) {
    const query = new URLSearchParams()
    if (year) query.set('year', String(year))
    if (month) query.set('month', String(month))
    const suffix = query.size ? `?${query.toString()}` : ''
    const data = await request(`/api/budgets${suffix}`, {token, signal})
    if (!Array.isArray(data)) {
        throw new BudgetError('API ngân sách trả về dữ liệu không hợp lệ.', 502)
    }
    return data
}

export async function createBudgets(budgets, token) {
    return request(`/api/budgets`, {
        method: 'POST',
        body: budgets,
        token
    })
}
export async function updateBudgets(id, budgets, token) {
    return request(`/api/budgets/${id}`, {
        method: 'PUT',
        body: budgets,
        token,
    })
}
export async function deleteBudgets(id, token) {
    return request(`/api/budgets/${id}`,{
        method: 'DELETE',
        token,
    })
}