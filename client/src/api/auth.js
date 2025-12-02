import { apiFetch, setAccessToken } from './http'

export async function signup(payload) {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    let msg = 'Unable to sign up. Please try again.'
    try {
      const err = await res.json()
      msg = err.message || msg
    } catch {}
    throw new Error(msg)
  }
  const data = await res.json()
  setAccessToken(data.accessToken)
  return data
}

export async function login(payload) {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    let msg = 'Unable to sign in. Please try again.'
    try {
      const err = await res.json()
      msg = err.message || msg
    } catch {}
    throw new Error(msg)
  }
  const data = await res.json()
  setAccessToken(data.accessToken)
  return data
}

export async function me() {
  const res = await apiFetch('/auth/me', { method: 'GET' })
  if (!res.ok) throw new Error('me_failed')
  return res.json()
}

export async function refresh() {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  })
  if (!res.ok) throw new Error('refresh_failed')
  const data = await res.json()
  setAccessToken(data.accessToken)
  return data
}

export async function logout() {
  await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  })
}
