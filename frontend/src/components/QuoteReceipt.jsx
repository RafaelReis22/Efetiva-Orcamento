import { CheckCircle2 } from 'lucide-react'
import ProductTile from './ProductTile'
import { displayName, formatBRL, formatDate, statusInfo } from '../lib/format'

// Orçamento gerado. `linhas` é o carrinho no momento da geração
// (o DTO do backend só traz idProduto e quantidade de cada item).
export default function QuoteReceipt({ orcamento, linhas, busy, error, onEffect, onNew }) {
  const status = statusInfo(orcamento.status)
  const pending = orcamento.status === 'PENDENTE'
  const entrega = [orcamento.estadoEntrega, orcamento.paisEntrega].filter(Boolean).join(', ')

  return (
    <div className="eo-quote-page">
      <main className="eo-wrap eo-main">
        <article className="eo-quote" aria-labelledby="eo-quote-title">
          <div className="eo-quote__card">
            <header className={`eo-quote__hero eo-quote__hero--${status.tone}`}>
              <div>
                <h1 id="eo-quote-title" style={{ fontSize: 14, fontWeight: 700, color: 'var(--muted-2)' }}>
                  Orçamento #{orcamento.id}
                </h1>
                <div className="eo-quote__total num">{formatBRL(orcamento.custoConsumidor)}</div>
                <div style={{ color: 'var(--muted-2)' }}>
                  {orcamento.nomeCliente || 'Cliente não informado'}
                  {entrega && ` · entrega em ${entrega}`}
                </div>
              </div>
              <div className="eo-quote__status">
                <span className={`eo-status eo-status--${status.tone}`}>
                  {orcamento.status === 'EFETIVADO' && <CheckCircle2 size={16} aria-hidden="true" />}
                  {status.label}
                </span>
                <div className="num" style={{ color: 'var(--muted-2)', marginTop: 8, fontSize: 13 }}>
                  {orcamento.dataValidade ? `Válido até ${formatDate(orcamento.dataValidade)}` : status.hint}
                </div>
              </div>
            </header>

            {linhas?.length > 0 && (
              <ul className="eo-quote__items" style={{ listStyle: 'none' }} aria-label="Itens do orçamento">
                {linhas.map((it) => (
                  <li key={it.produto.id} className="eo-quote__item">
                    <ProductTile product={it.produto} size={44} iconSize={22} />
                    <span>
                      {displayName(it.produto)} <span className="muted num" style={{ fontWeight: 500 }}>× {it.quantidade}</span>
                    </span>
                    <span className="num" style={{ fontWeight: 700 }}>
                      {formatBRL(it.produto.precoUnitario * it.quantidade)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="eo-quote__sums num">
              <div>
                <span>Itens</span>
                <span>{formatBRL(orcamento.custoItens)}</span>
              </div>
              <div>
                <span>Impostos (estadual + federal)</span>
                <span>{formatBRL(orcamento.imposto)}</span>
              </div>
              <div className="discount">
                <span>Descontos</span>
                <span>− {formatBRL(orcamento.desconto)}</span>
              </div>
              <div className="total">
                <span>Total</span>
                <span>{formatBRL(orcamento.custoConsumidor)}</span>
              </div>
            </div>

            {error && (
              <div className="eo-notice" role="alert" style={{ margin: '0 28px 16px' }}>
                {error}
              </div>
            )}

            <div className="eo-quote__actions">
              {pending && (
                <button type="button" className="eo-btn eo-btn--lg" onClick={onEffect} disabled={busy}>
                  {busy ? 'Efetivando…' : 'Cliente aprovou · efetivar compra'}
                </button>
              )}
              <button type="button" className="eo-btn eo-btn--lg eo-btn--ghost" onClick={onNew}>
                Novo orçamento
              </button>
            </div>
          </div>

          <p className="eo-hint" style={{ textAlign: 'center', marginTop: 16, fontSize: 14 }}>
            {pending
              ? 'Ao efetivar, o estoque é baixado. Se faltar algum item, o orçamento é recusado e nada muda.'
              : status.hint}
          </p>
        </article>
      </main>
    </div>
  )
}
