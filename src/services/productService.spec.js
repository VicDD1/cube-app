import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe('catalogue', () => {
  it('sert des fiches de démonstration liées au catalogue sans appeler le réseau', async () => {
    vi.stubEnv('VITE_CUBE_API_URL', '')
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    const { catalogFetch, isDemoCatalog } = await import('./productService')

    expect(isDemoCatalog).toBe(true)
    const bikes = await (await catalogFetch('VarianteVelo/GetVariantes')).json()
    expect(bikes.length).toBeGreaterThan(0)
    const ref = bikes[0].reference
    const detail = await (await catalogFetch(`VarianteVelo/GetFullDetails/${ref}`)).json()
    expect(detail).toEqual(bikes[0])
    expect(await (await catalogFetch(`Articles/GetStock/${ref}`)).json()).toEqual({ articleInventaires: [] })
    expect((await catalogFetch('VarianteVelo/GetFullDetails/absent')).status).toBe(404)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('utilise le catalogue configuré et conserve le statut renvoyé par son API', async () => {
    vi.stubEnv('VITE_CUBE_API_URL', 'https://catalog.example/')
    const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 503 }))
    vi.stubGlobal('fetch', fetch)
    const { catalogFetch, isDemoCatalog } = await import('./productService')

    expect(isDemoCatalog).toBe(false)
    expect((await catalogFetch('VarianteVelo/GetVariantes')).status).toBe(503)
    expect(fetch).toHaveBeenCalledWith('https://catalog.example/api/VarianteVelo/GetVariantes')
  })
})
