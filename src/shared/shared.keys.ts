export const sharedKeys = {
  geo: {
    all: ['geo'] as const,
    countries: () => [...sharedKeys.geo.all, 'countries'] as const,
    states: (countryId: string) =>
      [...sharedKeys.geo.all, 'states', countryId] as const,
    cities: (stateId: string) =>
      [...sharedKeys.geo.all, 'cities', stateId] as const,
  },
  vehicle: {
    all: ['vehicle-catalog'] as const,
    brands: () => [...sharedKeys.vehicle.all, 'brands'] as const,
    gamas: () => [...sharedKeys.vehicle.all, 'gamas'] as const,
    groupFamilies: () => [...sharedKeys.vehicle.all, 'group-families'] as const,
    families: (gamaId?: string) =>
      [...sharedKeys.vehicle.all, 'families', gamaId] as const,
    vehicleModels: (gamaId?: string) =>
      [...sharedKeys.vehicle.all, 'vehicle-models', gamaId] as const,
  },
}
