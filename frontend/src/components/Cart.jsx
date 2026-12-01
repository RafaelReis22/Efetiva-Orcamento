import { useState } from 'react'
import { X } from 'lucide-react'
import Stepper from './Stepper'
import ProductTile from './ProductTile'
import QuoteReceipt from './QuoteReceipt'
import { api } from '../lib/api'
import { buildStock, cartSubtotal, cartUnits } from '../lib/cart'
import { displayName, formatBRL } from '../lib/format'

// Estados atendidos pelo backend (ServicoDeVendas.validaLocalEntrega): só Brasil.
const ESTADOS = ['SP', 'RS', 'PE']
const PAIS = 'Brasil'
const UNKNOWN_STOCK = buildStock([])

export default function Cart({ items, onClear, setItems, stock = UNKNOWN_STOCK, onStockChange, onBrowse }) {
  const [nomeCliente, setNome] = useState('')
  const [estado, setEstado] = useState('SP')
  const [quote, setQuote] = useState(null) // { orcamento, linhas }
  const [erro, setErro] = useState('')
  const [busy, setBusy] = useState(false)

  const gerarOrcamento = async () => {
    if (!nomeCliente.trim()) {
      setErro('Informe o nome do cliente para gerar o orçamento.')
      return
    }
    setErro('')
    setBusy(true)
    try {
      const orcamento = await api.criarOrcamento({
        nomeCliente: nomeCliente.trim(),
        estadoEntrega: estado,
        paisEntrega: PAIS,
        itens: items.map((it) => ({ idProduto: it.produto.id, qtdade: it.quantidade })),
      })
      if (orcamento.status === 'RECUSADO_LOCAL') {
        setErro(`Não entregamos em ${estado}. Atendemos SP, RS e PE.`)
        return
      }
      // Campos de cliente vêm do backend; o fallback cobre versões antigas do DTO.
      setQuote({
        orcamento: {
          ...orcamento,
          nomeCliente: orcamento.nomeCliente ?? nomeCliente.trim(),
          estadoEntrega: orcamento.estadoEntrega ?? estado,
          paisEntrega: orcamento.paisEntrega ?? PAIS,
        },
        linhas: items,
      })
      onClear()
    } catch (err) {
      setErro(err.message || 'Falha de conexão com o servidor.')
    } finally {
      setBusy(false)
    }
  }

  const efetivarOrcamento = async () => {
    setErro('')
    setBusy(true)
    try {
      const atualizado = await api.efetivarOrcamento(quote.orcamento.id)
      setQuote((q) => ({ ...q, orcamento: { ...q.orcamento, ...atualizado } }))
      if (atualizado.status === 'EFETIVADO') onStockChange?.()
    } catch (err) {
      setErro(err.message || 'Falha ao efetivar.')
    } finally {
      setBusy(false)
    }
  }

  if (quote) {
    return (
      <QuoteReceipt
        orcamento={quote.orcamento}
        linhas={quote.linhas}
        busy={busy}
        error={erro}
        onEffect={efetivarOrcamento}
        onNew={() => {
          setQuote(null)
          setErro('')
          setNome('')
          onBrowse?.()
        }}
      />
    )
  }

  const updateQty = (idProduto, quantidade) =>
    setItems(items.map((it) => (it.produto.id === idProduto ? { ...it, quantidade } : it)))
  const units = cartUnits(items)

  return (
    <main className="eo-wrap eo-main">
      {onBrowse && (
        <button type="button" className="eo-back" onClick={onBrowse}>
          ← Continuar escolhendo
        </button>
      )}
      <h1 className="eo-title" style={{ margin: '10px 0 22px' }}>
        Fechar orçamento
      </h1>

      {items.length === 0 ? (
        <div className="eo-empty">
          <strong>Seu carrinho está vazio.</strong>
          <p>Escolha produtos na vitrine para montar um orçamento.</p>
          {onBrowse && (
            <button type="button" className="eo-btn" style={{ marginTop: 14 }} onClick={onBrowse}>
              Ver produtos
            </button>
          )}
        </div>
      ) : (
        <div className="eo-split">
          <section className="eo-split__main" aria-label="Itens do carrinho">
            {items.map((it) => {
              const name = displayName(it.produto)
              const available = stock.available(it.produto.id)
              const low = Number.isFinite(available) && available <= 5
              return (
                <article key={it.produto.id} className="eo-line">
                  <ProductTile product={it.produto} size={72} iconSize={32} />
                  <div className="eo-line__info">
                    <strong>{name}</strong>
                    <span className="num" style={{ color: low ? 'var(--warning)' : 'var(--muted)', fontWeight: low ? 600 : 400 }}>
                      {formatBRL(it.produto.precoUnitario)} cada
                      {Number.isFinite(available) && ` · ${low ? `últimas ${available}` : `${available} em estoque`}`}
                    </span>
                  </div>
                  <Stepper value={it.quantidade} onChange={(q) => updateQty(it.produto.id, q)} max={available} label={name} />
                  <div className="eo-line__total num">{formatBRL(it.produto.precoUnitario * it.quantidade)}</div>
                  <button
                    type="button"
                    className="eo-round"
                    aria-label={`Remover ${name}`}
                    onClick={() => setItems(items.filter((x) => x.produto.id !== it.produto.id))}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </article>
              )
            })}
            <div>
              <button type="button" className="eo-btn eo-btn--quiet" onClick={onClear}>
                Esvaziar carrinho
              </button>
            </div>
          </section>

          <aside className="eo-split__side">
            <form
              className="eo-panel"
              onSubmit={(e) => {
                e.preventDefault()
                gerarOrcamento()
              }}
            >
              <h2>Para quem é?</h2>
              {erro && (
                <div className="eo-notice" role="alert">
                  {erro}
                </div>
              )}
              <label className="eo-field" htmlFor="eo-cliente">
                Nome do cliente
                <input
                  id="eo-cliente"
                  className="eo-input"
                  value={nomeCliente}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="João da Silva"
                  autoComplete="name"
                />
              </label>
              <div className="eo-field">
                <span id="eo-estado-label">Entregar em</span>
                <div className="eo-states" role="group" aria-labelledby="eo-estado-label">
                  {ESTADOS.map((uf) => (
                    <button key={uf} type="button" aria-pressed={estado === uf} onClick={() => setEstado(uf)}>
                      {uf}
                    </button>
                  ))}
                </div>
                <span className="eo-hint" style={{ fontWeight: 400 }}>
                  Só entregamos no Brasil, nesses três estados.
                </span>
              </div>
              <div className="eo-sums num">
                <div>
                  <span>
                    {units} {units === 1 ? 'item' : 'itens'}
                  </span>
                  <span>{formatBRL(cartSubtotal(items))}</span>
                </div>
                <div>
                  <span>Impostos e descontos</span>
                  <span>calculados ao gerar</span>
                </div>
              </div>
              <button type="submit" className="eo-btn eo-btn--lg eo-btn--block" disabled={busy}>
                {busy ? 'Gerando…' : 'Gerar orçamento'}
              </button>
              <p className="eo-hint" style={{ textAlign: 'center' }}>
                Vale por 21 dias
              </p>
            </form>
          </aside>
        </div>
      )}
    </main>
  )
}
