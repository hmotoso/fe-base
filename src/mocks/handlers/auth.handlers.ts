import { http, HttpResponse } from 'msw'
import { MOCK_CREDENTIALS, MOCK_USER } from '../data/auth.data'

const BASE = import.meta.env.VITE_API_BASE_URL

let isLoggedIn = false

export const authHandlers = [
  http.post(`${BASE}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string }

    if (
      body.email === MOCK_CREDENTIALS.email &&
      body.password === MOCK_CREDENTIALS.password
    ) {
      isLoggedIn = true
      return HttpResponse.json({ user: MOCK_USER })
    }

    return HttpResponse.json(
      { message: 'Invalid credentials' },
      { status: 401 },
    )
  }),

  http.post(`${BASE}/auth/logout`, () => {
    isLoggedIn = false
    return new HttpResponse(null, { status: 204 })
  }),

  http.post(
    `${BASE}/auth/refresh`,
    () => new HttpResponse(null, { status: 204 }),
  ),

  http.get(`${BASE}/auth/me`, () => {
    if (!isLoggedIn) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    return HttpResponse.json(MOCK_USER)
  }),
]
