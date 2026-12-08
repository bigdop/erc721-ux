export const ipfsToHttp = (u: string) =>
  u.startsWith('ipfs://') ? 'https://gateway.pinata.cloud/ipfs/' + u.slice(7).replace(/^ipfs\//, '') : u

export type Meta = { image?: string; name?: string; description?: string; attributes?: { trait_type?: string; value?: unknown }[] }

export async function fetchMeta(uri: string): Promise<Meta> {
  const res = await fetch(ipfsToHttp(uri))
  if (!res.ok) throw new Error(`Metadata introuvable (${res.status})`)
  const m = (await res.json()) as Meta
  if (m.image) m.image = ipfsToHttp(m.image)
  return m
}
