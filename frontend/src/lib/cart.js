// Regras de carrinho do lado do cliente: só o que a tela precisa para não
// deixar montar um pedido que o backend vai recusar por estoque.
// Impostos e descontos NÃO são calculados aqui: a fonte de verdade é o backend.

// /estoque lista só produtos com item de estoque; ausente = sem estoque.
// Lista vazia (ou falha) = estoque desconhecido → não bloqueia.
export function buildStock(itensEstoque) {
  const map = new Map((itensEstoque ?? []).map((it) => [it.idProduto, it.quantidadeDisponivel]))
  return {
    known: map.size > 0,
    available(idProduto) {
      if (map.size === 0) return Infinity
      return map.get(idProduto) ?? 0
    },
  }
}

export function quantityInCart(items, idProduto) {
  return items.filter((it) => it.produto.id === idProduto).reduce((sum, it) => sum + it.quantidade, 0)
}

export function cartSubtotal(items) {
  return items.reduce((sum, it) => sum + it.produto.precoUnitario * it.quantidade, 0)
}

export function cartUnits(items) {
  return items.reduce((sum, it) => sum + it.quantidade, 0)
}

export function addToCart(items, produto, quantidade) {
  const existing = items.find((it) => it.produto.id === produto.id)
  if (existing) {
    return items.map((it) => (it.produto.id === produto.id ? { ...it, quantidade: it.quantidade + quantidade } : it))
  }
  return [...items, { produto, quantidade }]
}
