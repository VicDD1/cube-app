import { getDemoCatalogData } from './demoCatalog'

const apiOrigin = import.meta.env.VITE_CUBE_API_URL?.trim().replace(/\/+$/, '')
export const isDemoCatalog = !apiOrigin

export async function catalogFetch(path) {
  if (apiOrigin) return fetch(`${apiOrigin}/api/${path}`)

  const data = getDemoCatalogData(path)
  return data === undefined ? new Response(null, { status: 404 }) : Response.json(data)
}
