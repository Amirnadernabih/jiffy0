let accessToken = null
let refreshing = null

export function setAccessToken(token) {
  accessToken = token
}

async function refreshAccessToken() {
  if (!refreshing) {
    refreshing = fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then(async (r) => {
        if (!r.ok) throw new Error('refresh_failed')
        const data = await r.json()
        accessToken = data.accessToken || null
        return accessToken
      })
      .finally(() => {
        refreshing = null
      })
  }
  return refreshing
}

export async function apiFetch(path, options = {}) {
  const url = `${import.meta.env.VITE_API_BASE_URL}${path}`
  const headers = new Headers(options.headers || {})
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
  const res = await fetch(url, { ...options, headers })
  if (res.status !== 401) return res
  try {
    await refreshAccessToken()
  } catch {
    return res
  }
  const headers2 = new Headers(options.headers || {})
  if (accessToken) headers2.set('Authorization', `Bearer ${accessToken}`)
  return fetch(url, { ...options, headers: headers2 })
}
