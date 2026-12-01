const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatBRL(value) {
  return brl.format(Number(value) || 0)
}

// "YYYY-MM-DD" → "22/12/2026" sem passar por UTC (evita voltar um dia).
export function formatDate(isoDay) {
  if (!isoDay) return '—'
  const [year, month, day] = String(isoDay).slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}

// Data local de hoje em "YYYY-MM-DD" (toISOString usaria UTC e viraria o dia à noite).
export function todayISO(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// No catálogo, "*" no fim da descrição marca produto essencial (imposto reduzido em PE).
export function isEssential(product) {
  return String(product?.descricao ?? '').endsWith('*')
}

export function displayName(product) {
  return String(product?.descricao ?? '').replace(/\*$/, '')
}

const STATUS = {
  PENDENTE: { label: 'Aguardando o cliente', tone: 'warning', hint: 'Aguardando efetivação' },
  EFETIVADO: { label: 'Efetivado', tone: 'success', hint: 'Compra concluída e estoque baixado' },
  EXPIRADO: { label: 'Expirado', tone: 'muted', hint: 'Passou da validade de 21 dias' },
  RECUSADO_LOCAL: { label: 'Recusado', tone: 'danger', hint: 'Local de entrega não atendido' },
  RECUSADO_ESTOQUE: { label: 'Recusado', tone: 'danger', hint: 'Estoque insuficiente para algum item' },
}

export function statusInfo(status) {
  return STATUS[status] ?? { label: status ?? '—', tone: 'muted', hint: '' }
}
