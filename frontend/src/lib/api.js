// Cliente da API do sist-vendas. O proxy do Vite remove o prefixo /api.
const BASE = '/api'

async function getJson(path, fallback) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) {
    if (fallback !== undefined) return fallback
    throw new Error(`Falha ao carregar ${path} (${res.status})`)
  }
  return res.json()
}

export const api = {
  produtos: () => getJson('/produtos'),
  estoque: () => getJson('/estoque', []),

  // O backend devolve o orçamento no corpo também em 400 (RECUSADO_LOCAL), 409 e 410.
  async criarOrcamento(payload) {
    const res = await fetch(`${BASE}/orcamentos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.status === 404) throw new Error('Algum produto do carrinho não existe mais no catálogo.')
    if (res.status >= 500) throw new Error('O servidor não conseguiu gerar o orçamento. Tente de novo.')
    return res.json()
  },

  async efetivarOrcamento(id) {
    const res = await fetch(`${BASE}/orcamentos/efetivar/${id}`, { method: 'POST' })
    if (res.status === 404) throw new Error(`Orçamento #${id} não encontrado.`)
    if (res.status >= 500) throw new Error('O servidor não conseguiu efetivar. Tente de novo.')
    return res.json()
  },

  async gerencial(dataInicio, dataFim) {
    const q = `?dataInicio=${dataInicio}&dataFim=${dataFim}`
    const [volume, porProduto, conversao, texto] = await Promise.all([
      getJson(`/gerencial/vendas/volume${q}`, 0),
      getJson(`/gerencial/produtos/vendas${q}`, {}),
      getJson(`/gerencial/orcamentos/conversao${q}`, 0),
      fetch(`${BASE}/gerencial/relatorios/vendasProdutoTexto${q}`).then((r) => (r.ok ? r.text() : '')),
    ])
    return { volume: Number(volume) || 0, porProduto: porProduto ?? {}, conversao: Number(conversao) || 0, texto }
  },
}
