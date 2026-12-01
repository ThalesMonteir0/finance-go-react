// Helper de fetch para as rotas internas do Next (app/api/...). Mantém o
// mesmo formato de erro que o axios usava (err.response.status/data), para
// que as páginas que já tratam erros (err.response?.data?.message etc.)
// continuem funcionando sem mudanças.
export async function apiRequest(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const data = await res.json().catch(() => null)

  if (!res.ok) {
    const error = new Error(data?.error || `Request failed with status ${res.status}`)
    error.response = { status: res.status, data }
    throw error
  }

  return data
}
