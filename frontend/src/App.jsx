import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import Catalog from './components/Catalog'
import Cart from './components/Cart'
import Managerial from './components/Managerial'
import { api } from './lib/api'
import { addToCart, buildStock, cartUnits } from './lib/cart'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary capturou:', error, errorInfo)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="eo-crash" role="alert">
          <h2>Esta tela encontrou um erro</h2>
          <p className="muted">Recarregue a página. Se continuar, envie o detalhe abaixo para o suporte.</p>
          <pre>{String(this.state.error)}</pre>
          <button type="button" className="eo-btn eo-btn--ghost" onClick={() => this.setState({ error: null })}>
            Tentar de novo
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

const TABS = [
  { id: 'catalog', label: 'Produtos' },
  { id: 'cart', label: 'Orçamento' },
  { id: 'managerial', label: 'Gerencial' },
]

function App() {
  const [activeTab, setActiveTab] = useState('catalog')
  const [cartItems, setCartItems] = useState([])
  const [products, setProducts] = useState([])
  const [stockList, setStockList] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let alive = true
    Promise.all([api.produtos(), api.estoque()])
      .then(([produtos, estoque]) => {
        if (!alive) return
        setProducts(Array.isArray(produtos) ? produtos : [])
        setStockList(Array.isArray(estoque) ? estoque : [])
      })
      .catch((err) => alive && setLoadError(err.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  const refreshStock = useCallback(() => {
    api.estoque().then((estoque) => setStockList(Array.isArray(estoque) ? estoque : [])).catch(() => {})
  }, [])

  const stock = useMemo(() => buildStock(stockList), [stockList])
  const units = cartUnits(cartItems)

  return (
    <>
      <header className="eo-top">
        <div className="eo-wrap eo-top__inner">
          <div className="eo-brand" aria-label="Efetiva Orçamento">
            efetiva<span>.</span>
          </div>
          <nav className="eo-nav" aria-label="Seções">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-current={activeTab === id ? 'page' : undefined}
                onClick={() => setActiveTab(id)}
              >
                {label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            className={`eo-cart-pill${units === 0 ? ' eo-cart-pill--empty' : ''}`}
            onClick={() => setActiveTab('cart')}
          >
            <ShoppingBag size={16} aria-hidden="true" />
            <span className="num">{units === 0 ? 'Carrinho vazio' : `Carrinho · ${units}`}</span>
          </button>
        </div>
      </header>

      {/* As abas ficam montadas: carrinho, orçamento gerado e filtros sobrevivem à troca de aba. */}
      <div hidden={activeTab !== 'catalog'}>
        <ErrorBoundary>
          <Catalog
            products={products}
            stock={stock}
            items={cartItems}
            loading={loading}
            error={loadError}
            active={activeTab === 'catalog'}
            onAdd={(produto, quantidade) => setCartItems((prev) => addToCart(prev, produto, quantidade))}
            onReview={() => setActiveTab('cart')}
          />
        </ErrorBoundary>
      </div>
      <div hidden={activeTab !== 'cart'}>
        <ErrorBoundary>
          <Cart
            items={cartItems}
            setItems={setCartItems}
            onClear={() => setCartItems([])}
            stock={stock}
            onStockChange={refreshStock}
            onBrowse={() => setActiveTab('catalog')}
          />
        </ErrorBoundary>
      </div>
      <div hidden={activeTab !== 'managerial'}>
        <ErrorBoundary>
          <Managerial products={products} autoLoad />
        </ErrorBoundary>
      </div>
    </>
  )
}

export default App
