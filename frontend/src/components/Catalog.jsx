import { useState } from 'react'
import { Check, Plus } from 'lucide-react'
import Stepper from './Stepper'
import ProductTile from './ProductTile'
import { displayName, formatBRL } from '../lib/format'
import { cartSubtotal, cartUnits, quantityInCart } from '../lib/cart'
import { CATEGORIES, productCategory } from '../lib/products'

const LOW_STOCK = 5

export default function Catalog({ products, stock, items, loading, error, active = true, onAdd, onReview }) {
  const [category, setCategory] = useState('Tudo')

  // Esgotados vão para o fim, mantendo a ordem do backend entre os demais.
  const visible = products
    .filter((p) => category === 'Tudo' || productCategory(p) === category)
    .map((p, index) => ({ p, index, out: stock.available(p.id) <= 0 }))
    .sort((a, b) => Number(a.out) - Number(b.out) || a.index - b.index)

  return (
    <>
      <main className={`eo-wrap eo-main${items.length > 0 ? ' eo-main--with-bar' : ''}`}>
        <div className="eo-head">
          <div>
            <h1 className="eo-title">O que o cliente vai levar?</h1>
            <p className="eo-sub">Escolha a quantidade e adicione ao orçamento. Esgotados ficam no fim.</p>
          </div>
          <div className="eo-chips" role="group" aria-label="Categoria">
            {CATEGORIES.map((c) => (
              <button key={c} type="button" className="eo-chip" aria-pressed={category === c} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {loading && <div className="eo-empty">Carregando produtos…</div>}
        {!loading && error && (
          <div className="eo-notice" role="alert">
            Não foi possível carregar os produtos ({error}). Confira se o backend está rodando na porta 8081.
          </div>
        )}
        {!loading && !error && visible.length === 0 && (
          <div className="eo-empty">
            <strong>Nenhum produto aqui</strong>
            {products.length === 0 ? 'Nenhum produto cadastrado no backend.' : 'Nenhum produto nesta categoria.'}
          </div>
        )}
        {!loading && visible.length > 0 && (
          <div className="eo-grid">
            {visible.map(({ p, out }) => (
              <ProductCard
                key={p.id}
                product={p}
                out={out}
                stockKnown={stock.known}
                inStock={stock.available(p.id)}
                inCart={quantityInCart(items, p.id)}
                onAdd={onAdd}
              />
            ))}
          </div>
        )}
      </main>

      {active && items.length > 0 && <CartBar items={items} onReview={onReview} />}
    </>
  )
}

function stockBadge(inStock, known) {
  if (!known) return null
  if (inStock <= 0) return { text: 'Esgotado', tone: 'out' }
  if (inStock <= LOW_STOCK) return { text: `Últimas ${inStock}`, tone: 'low' }
  return { text: `${inStock} em estoque`, tone: '' }
}

function ProductCard({ product, out, stockKnown, inStock, inCart, onAdd }) {
  const [qtd, setQtd] = useState(1)
  const name = displayName(product)
  const remaining = inStock - inCart
  const exhausted = remaining <= 0
  const badge = stockBadge(inStock, stockKnown)
  const max = Math.max(remaining, 1)

  return (
    <article className={`eo-card${out ? ' eo-card--out' : ''}`}>
      <div className="eo-card__media">
        <ProductTile product={product} soldOut={out} size={108} className="eo-card__media" />
        {badge && <span className={`eo-badge${badge.tone ? ` eo-badge--${badge.tone}` : ''}`}>{badge.text}</span>}
      </div>
      <div className="eo-card__body">
        <div className="eo-card__name">
          <h2>{name}</h2>
          <span>{productCategory(product)}</span>
        </div>
        <div className="eo-price num">{formatBRL(product.precoUnitario)}</div>
        {out ? (
          <div className="eo-soldout">
            <span>Sem estoque</span>
          </div>
        ) : (
          <div className="eo-card__buy">
            <Stepper value={Math.min(qtd, max)} onChange={setQtd} max={max} label={name} disabled={exhausted} />
            <button
              type="button"
              className={`eo-btn${inCart > 0 ? ' eo-btn--soft' : ''}`}
              disabled={exhausted}
              onClick={() => {
                onAdd(product, Math.min(qtd, remaining))
                setQtd(1)
              }}
            >
              {inCart > 0 ? (
                <>
                  <Check size={16} aria-hidden="true" /> {exhausted ? 'Tudo no carrinho' : `${inCart} no carrinho`}
                </>
              ) : (
                <>
                  <Plus size={16} aria-hidden="true" /> Adicionar
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </article>
  )
}

function CartBar({ items, onReview }) {
  const units = cartUnits(items)
  const resumo = items.map((it) => `${displayName(it.produto)} × ${it.quantidade}`).join(' · ')
  return (
    <div className="eo-bar" role="region" aria-label="Resumo do carrinho">
      <div className="eo-wrap eo-bar__inner">
        <div className="eo-bar__items">
          <span style={{ fontWeight: 700 }}>
            {units} {units === 1 ? 'item' : 'itens'}
          </span>
          <span>{resumo}</span>
        </div>
        <div className="eo-bar__total">
          <span>
            <span style={{ color: '#b9bcd0', marginRight: 8 }}>Subtotal</span>
            <strong className="num">{formatBRL(cartSubtotal(items))}</strong>
          </span>
          <button type="button" className="eo-btn" onClick={onReview}>
            Fechar orçamento
          </button>
        </div>
      </div>
    </div>
  )
}
