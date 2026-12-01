import { describe, it, expect } from 'vitest'
import { buildStock, quantityInCart, cartSubtotal, cartUnits, addToCart } from '../lib/cart'

const tv = { id: 10, descricao: 'Televisor', precoUnitario: 2000 }
const fogao = { id: 30, descricao: 'Fogao', precoUnitario: 1200 }

describe('cart', () => {
  it('produto fora da lista de estoque conta como sem estoque', () => {
    const stock = buildStock([{ idProduto: 10, quantidadeDisponivel: 7 }])
    expect(stock.known).toBe(true)
    expect(stock.available(10)).toBe(7)
    expect(stock.available(30)).toBe(0)
  })

  it('estoque desconhecido não bloqueia', () => {
    expect(buildStock([]).available(30)).toBe(Infinity)
    expect(buildStock(undefined).known).toBe(false)
  })

  it('soma quantidade ao adicionar produto que já está no carrinho', () => {
    let items = addToCart([], tv, 1)
    items = addToCart(items, tv, 2)
    items = addToCart(items, fogao, 1)
    expect(items).toHaveLength(2)
    expect(quantityInCart(items, 10)).toBe(3)
    expect(cartUnits(items)).toBe(4)
    expect(cartSubtotal(items)).toBe(7200)
  })
})
