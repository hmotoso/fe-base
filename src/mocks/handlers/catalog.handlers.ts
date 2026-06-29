import { http, HttpResponse } from 'msw'
import {
  MOCK_BRANDS,
  MOCK_FAMILIES,
  MOCK_GAMAS,
  MOCK_GROUP_FAMILIES,
  MOCK_VEHICLE_MODELS,
} from '../data/catalog.data'

const BASE = import.meta.env.VITE_API_BASE_URL

export const catalogHandlers = [
  http.get(`${BASE}/Brand`, () => HttpResponse.json(MOCK_BRANDS)),

  http.get(`${BASE}/Gama`, () => HttpResponse.json(MOCK_GAMAS)),

  http.get(`${BASE}/GroupFamily`, () => HttpResponse.json(MOCK_GROUP_FAMILIES)),

  http.get(`${BASE}/Family`, ({ request }) => {
    const url = new URL(request.url)
    const gamaId = url.searchParams.get('idGama')
    const families = gamaId
      ? MOCK_FAMILIES.filter((f) => f.gamaId === gamaId)
      : MOCK_FAMILIES
    return HttpResponse.json(families)
  }),

  http.get(`${BASE}/VehicleModel`, ({ request }) => {
    const url = new URL(request.url)
    const familyId = url.searchParams.get('idFamily')
    const gamaId = url.searchParams.get('idGama')

    let models = [...MOCK_VEHICLE_MODELS]

    if (familyId) {
      models = models.filter((m) => m.familyId === familyId)
    } else if (gamaId) {
      const familyIds = MOCK_FAMILIES.filter((f) => f.gamaId === gamaId).map(
        (f) => f.id,
      )
      models = models.filter((m) => familyIds.includes(m.familyId))
    }

    return HttpResponse.json(models)
  }),
]
