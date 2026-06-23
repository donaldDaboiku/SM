const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1'

function getToken() {
  return localStorage.getItem('sms_token')
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('sms_token', token)
  } else {
    localStorage.removeItem('sms_token')
  }
}

export async function apiRequest(path, options = {}) {
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...options.headers,
  }

  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message =
      data.message ||
      data.error ||
      Object.values(data.errors || {}).flat().join(' ') ||
      'Request failed'
    throw new Error(message)
  }

  return data
}

function crudApi(resource) {
  return {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString()
      return apiRequest(`/${resource}${query ? `?${query}` : ''}`)
    },
    get: (id) => apiRequest(`/${resource}/${id}`),
    create: (payload) =>
      apiRequest(`/${resource}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (id, payload) =>
      apiRequest(`/${resource}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    remove: (id) =>
      apiRequest(`/${resource}/${id}`, {
        method: 'DELETE',
      }),
  }
}

export const authApi = {
  login: (credentials) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  register: (payload) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  me: () => apiRequest('/auth/me'),
}

export const studentsApi = crudApi('students')
export const teachersApi = crudApi('teachers')
export const classroomsApi = crudApi('classrooms')
export const subjectsApi = crudApi('subjects')
export const assessmentsApi = crudApi('assessments')
export const noticesApi = crudApi('notices')

export const paymentsApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/payments${query ? `?${query}` : ''}`)
  },
  get: (id) => apiRequest(`/payments/${id}`),
  create: (payload) =>
    apiRequest('/payments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  record: (id, payload) =>
    apiRequest(`/payments/${id}/record`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  receipt: (id, format = 'json') => {
    const token = localStorage.getItem('sms_token')
    const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
    return fetch(`${base}/payments/${id}/receipt?format=${format}`, {
      headers: {
        Accept: format === 'pdf' ? 'application/pdf' : 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
      },
    })
  },
  sendReceipt: (id, payload = {}) =>
    apiRequest(`/payments/${id}/send-receipt`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  sendReminders: (payload = {}) =>
    apiRequest('/payments/send-reminders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

export const scoresApi = {
  roster: (classId, assessmentId) =>
    apiRequest(`/classrooms/${classId}/assessments/${assessmentId}/scores`),
  save: (classId, assessmentId, payload) =>
    apiRequest(`/classrooms/${classId}/assessments/${assessmentId}/scores`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

export const resultsApi = {
  forClass: (classId, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/classrooms/${classId}/results${query ? `?${query}` : ''}`)
  },
}

export const lookupsApi = {
  academicSessions: () => apiRequest('/academic-sessions'),
  classLevels: () => apiRequest('/class-levels'),
  terms: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/terms${query ? `?${query}` : ''}`)
  },
}

export const attendanceApi = {
  roster: (classId, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/classrooms/${classId}/attendance${query ? `?${query}` : ''}`)
  },
  save: (classId, payload) =>
    apiRequest(`/classrooms/${classId}/attendance`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

export const parentApi = {
  children: () => apiRequest('/parent/children'),
  child: (id) => apiRequest(`/parent/children/${id}`),
  attendance: (id) => apiRequest(`/parent/children/${id}/attendance`),
  results: (id, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/parent/children/${id}/results${query ? `?${query}` : ''}`)
  },
  payments: (id) => apiRequest(`/parent/children/${id}/payments`),
  notices: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/parent/notices${query ? `?${query}` : ''}`)
  },
  receipt: (paymentId, format = 'pdf') => {
    const token = getToken()
    const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
    return fetch(`${base}/parent/payments/${paymentId}/receipt?format=${format}`, {
      headers: {
        Accept: format === 'pdf' ? 'application/pdf' : 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
      },
    })
  },
}

export const studentApi = {
  profile: () => apiRequest('/student/profile'),
  attendance: () => apiRequest('/student/attendance'),
  results: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/student/results${query ? `?${query}` : ''}`)
  },
  payments: () => apiRequest('/student/payments'),
  notices: () => apiRequest('/student/notices'),
  library: () => apiRequest('/student/library'),
  timetable: () => apiRequest('/student/timetable'),
  receipt: (paymentId, format = 'pdf') => {
    const token = getToken()
    const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
    return fetch(`${base}/student/payments/${paymentId}/receipt?format=${format}`, {
      headers: {
        Accept: format === 'pdf' ? 'application/pdf' : 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
      },
    })
  },
}

export const libraryApi = {
  books: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/library/books${query ? `?${query}` : ''}`)
  },
  createBook: (payload) =>
    apiRequest('/library/books', { method: 'POST', body: JSON.stringify(payload) }),
  transactions: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/library/transactions${query ? `?${query}` : ''}`)
  },
  issue: (payload) =>
    apiRequest('/library/issue', { method: 'POST', body: JSON.stringify(payload) }),
  returnBook: (transactionId) =>
    apiRequest(`/library/transactions/${transactionId}/return`, { method: 'POST' }),
}

export const expensesApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/expenses${query ? `?${query}` : ''}`)
  },
  create: (payload) =>
    apiRequest('/expenses', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    apiRequest(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => apiRequest(`/expenses/${id}`, { method: 'DELETE' }),
}

export const inventoryApi = {
  items: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/inventory/items${query ? `?${query}` : ''}`)
  },
  createItem: (payload) =>
    apiRequest('/inventory/items', { method: 'POST', body: JSON.stringify(payload) }),
  updateItem: (id, payload) =>
    apiRequest(`/inventory/items/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adjust: (id, payload) =>
    apiRequest(`/inventory/items/${id}/adjust`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logs: (id) => apiRequest(`/inventory/items/${id}/logs`),
}

export const financeApi = {
  summary: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/finance/summary${query ? `?${query}` : ''}`)
  },
}

export const timetableApi = {
  forClass: (classId) => apiRequest(`/timetable/classes/${classId}`),
  mine: () => apiRequest('/timetable/my'),
  createSlot: (payload) =>
    apiRequest('/timetable/slots', { method: 'POST', body: JSON.stringify(payload) }),
  updateSlot: (id, payload) =>
    apiRequest(`/timetable/slots/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  removeSlot: (id) => apiRequest(`/timetable/slots/${id}`, { method: 'DELETE' }),
}

export const reportsApi = {
  attendance: (classId, params) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/reports/classes/${classId}/attendance?${query}`)
  },
  attendancePdf: (classId, params) => {
    const token = localStorage.getItem('sms_token')
    const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
    const query = new URLSearchParams(params).toString()
    return fetch(`${base}/reports/classes/${classId}/attendance/pdf?${query}`, {
      headers: {
        Accept: 'application/pdf',
        Authorization: token ? `Bearer ${token}` : '',
      },
    })
  },
  results: (classId, params) => {
    const query = new URLSearchParams(params).toString()
    return apiRequest(`/reports/classes/${classId}/results?${query}`)
  },
  resultsPdf: (classId, params) => {
    const token = localStorage.getItem('sms_token')
    const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
    const query = new URLSearchParams(params).toString()
    return fetch(`${base}/reports/classes/${classId}/results/pdf?${query}`, {
      headers: {
        Accept: 'application/pdf',
        Authorization: token ? `Bearer ${token}` : '',
      },
    })
  },
}

export function unwrapList(response) {
  return Array.isArray(response.data) ? response.data : []
}

export function unwrapItem(response) {
  return response.data ?? response
}
