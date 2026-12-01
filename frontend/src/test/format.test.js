import { describe, it, expect } from 'vitest'
import { formatBRL, formatDate, todayISO, isEssential, displayName, statusInfo } from '../lib/format'

describe('format', () => {
  it('formata moeda em reais no padrão brasileiro', () => {
    expect(formatBRL(2000)).toMatch(/R\$\s2\.000,00/)
    expect(formatBRL(undefined)).toMatch(/R\$\s0,00/)
  })

  it('formata data ISO sem deslocar o dia', () => {
    expect(formatDate('2026-12-22')).toBe('22/12/2026')
    expect(formatDate(null)).toBe('—')
  })

  it('usa a data local, não UTC, para hoje', () => {
    expect(todayISO(new Date(2026, 10, 30, 23, 30))).toBe('2026-11-30')
  })

  it('reconhece produto essencial pelo asterisco e limpa o nome', () => {
    expect(isEssential({ descricao: 'Arroz*' })).toBe(true)
    expect(isEssential({ descricao: 'Oleo' })).toBe(false)
    expect(displayName({ descricao: 'Arroz*' })).toBe('Arroz')
  })

  it('traduz status do orçamento', () => {
    expect(statusInfo('EFETIVADO')).toMatchObject({ label: 'Efetivado', tone: 'success' })
    expect(statusInfo('RECUSADO_LOCAL').hint).toMatch(/local de entrega/i)
    expect(statusInfo('DESCONHECIDO').label).toBe('DESCONHECIDO')
  })
})
