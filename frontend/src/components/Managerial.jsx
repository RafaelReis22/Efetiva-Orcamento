import { useCallback, useEffect, useState } from 'react'
import ProductTile from './ProductTile'
import { api } from '../lib/api'
import { displayName, formatBRL, formatDate, todayISO } from '../lib/format'

function daysAgoISO(days) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return todayISO(d)
}

function startOfYearISO() {
  return `${new Date().getFullYear()}-01-01`
}

const PERIODS = [
  { id: '7d', label: '7 dias', start: () => daysAgoISO(7) },
  { id: '30d', label: '30 dias', start: () => daysAgoISO(30) },
  { id: 'ano', label: 'Este ano', start: startOfYearISO },
]

export default function Managerial({ products = [], autoLoad = false }) {
  const [periodo, setPeriodo] = useState('30d')
  const [dataInicio, setDataInicio] = useState(daysAgoISO(30))
  const [dataFim, setDataFim] = useState(todayISO())
  const [resultados, setResultados] = useState(null)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')

  const carregar = useCallback(async (inicio, fim) => {
    if (inicio > fim) {
      setErro('O início do período precisa ser antes do fim.')
      return
    }
    setErro('')
    setLoading(true)
    try {
      setResultados({ ...(await api.gerencial(inicio, fim)), dataInicio: inicio, dataFim: fim })
    } catch (err) {
      setErro(err.message || 'Não foi possível gerar os relatórios.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (autoLoad) carregar(daysAgoISO(30), todayISO())
  }, [autoLoad, carregar])

  const escolherPeriodo = (p) => {
    const inicio = p.start()
    const fim = todayISO()
    setPeriodo(p.id)
    setDataInicio(inicio)
    setDataFim(fim)
    carregar(inicio, fim)
  }

  return (
    <main className="eo-wrap eo-main">
      <div className="eo-head">
        <h1 className="eo-title">Como foram as vendas</h1>
        <form
          className="eo-filters"
          onSubmit={(e) => {
            e.preventDefault()
            setPeriodo(null)
            carregar(dataInicio, dataFim)
          }}
        >
          <div className="eo-chips" role="group" aria-label="Período">
            {PERIODS.map((p) => (
              <button key={p.id} type="button" className="eo-chip" aria-pressed={periodo === p.id} onClick={() => escolherPeriodo(p)}>
                {p.label}
              </button>
            ))}
          </div>
          <label className="eo-date" htmlFor="eo-inicio">
            Data início
            <input id="eo-inicio" type="date" value={dataInicio} max={dataFim} onChange={(e) => setDataInicio(e.target.value)} />
          </label>
          <label className="eo-date" htmlFor="eo-fim">
            Data fim
            <input id="eo-fim" type="date" value={dataFim} min={dataInicio} onChange={(e) => setDataFim(e.target.value)} />
          </label>
          <button type="submit" className="eo-btn" style={{ height: 36 }} disabled={loading}>
            {loading ? 'Carregando…' : 'Gerar relatórios'}
          </button>
        </form>
      </div>

      {erro && (
        <div className="eo-notice" role="alert">
          {erro}
        </div>
      )}
      {!resultados && !erro && <div className="eo-empty">{loading ? 'Carregando vendas…' : 'Escolha um período para ver as vendas.'}</div>}
      {resultados && <Results data={resultados} products={products} />}
    </main>
  )
}

function Results({ data, products }) {
  const [copiado, setCopiado] = useState(false)
  const byId = new Map(products.map((p) => [String(p.id), p]))
  const rows = Object.entries(data.porProduto)
    .map(([id, unidades]) => ({ id, product: byId.get(id) ?? { id, descricao: `Produto ${id}` }, unidades: Number(unidades) || 0 }))
    .sort((a, b) => b.unidades - a.unidades)
  const totalUnidades = rows.reduce((sum, r) => sum + r.unidades, 0)
  const max = Math.max(1, ...rows.map((r) => r.unidades))
  const conversao = Math.round(data.conversao * 100)

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(data.texto)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setCopiado(false)
    }
  }

  return (
    <>
      <section className="eo-story" aria-label="Resumo do período">
        <p>
          De {formatDate(data.dataInicio)} a {formatDate(data.dataFim)} a loja vendeu{' '}
          <strong className="num">{formatBRL(data.volume)}</strong>.{' '}
          {totalUnidades > 0 ? (
            <>
              <strong className="num">{conversao}%</strong> dos orçamentos viraram compra.
            </>
          ) : (
            'Nenhum orçamento foi efetivado no período.'
          )}
        </p>
        <div className="eo-story__facts num">
          <div>
            <b>{conversao}%</b>
            <span>de conversão</span>
          </div>
          <div>
            <b>{totalUnidades}</b>
            <span>{totalUnidades === 1 ? 'unidade' : 'unidades'}</span>
          </div>
          <div>
            <b>{rows.length}</b>
            <span>{rows.length === 1 ? 'produto' : 'produtos'}</span>
          </div>
        </div>
      </section>

      <div className="eo-section-head">
        <h2>Mais vendidos</h2>
        {data.texto && (
          <button type="button" className="eo-link" onClick={copiar}>
            {copiado ? 'Relatório copiado' : 'Copiar relatório em texto'}
          </button>
        )}
      </div>
      {rows.length === 0 ? (
        <div className="eo-empty" style={{ marginTop: 12 }}>
          Nenhuma venda efetivada no período.
        </div>
      ) : (
        <ol className="eo-ranking">
          {rows.map((r, i) => (
            <li key={r.id} className="eo-rank">
              <span className="eo-rank__pos">{i + 1}º</span>
              <ProductTile product={r.product} size={48} iconSize={24} />
              <div className="eo-rank__body">
                <div>
                  <span>{displayName(r.product)}</span>
                  <span className="num">
                    {r.unidades} {r.unidades === 1 ? 'unidade' : 'unidades'}
                  </span>
                </div>
                <div className="eo-meter" aria-hidden="true">
                  <div style={{ width: `${(r.unidades / max) * 100}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
