import { CookingPot, Droplet, Package, Refrigerator, Tv, UtensilsCrossed, WashingMachine, Wheat } from 'lucide-react'
import { displayName, isEssential } from './format'

// Ícone por palavra-chave da descrição (o backend não tem imagem nem categoria).
const KINDS = [
  [/televis|tv/, Tv, 'Eletro'],
  [/geladeira|refrigerador/, Refrigerator, 'Eletro'],
  [/fog[aã]o/, CookingPot, 'Eletro'],
  [/lava-?lou[cç]a/, UtensilsCrossed, 'Eletro'],
  [/lava-?roupa/, WashingMachine, 'Eletro'],
  [/arroz|farinha|trigo/, Wheat, 'Mercearia'],
  [/[oó]leo|azeite/, Droplet, 'Mercearia'],
]

function kindOf(product) {
  const name = displayName(product).toLowerCase()
  return KINDS.find(([re]) => re.test(name))
}

// Pares fundo/traço com contraste ≥ 3:1 para o ícone.
const TILES = [
  { bg: '#E9EAFF', ink: '#3B3FD9' },
  { bg: '#E3F4FF', ink: '#1F6FB2' },
  { bg: '#FFF1DE', ink: '#B4630B' },
  { bg: '#E6F6EE', ink: '#1C7A4E' },
  { bg: '#FCE8EF', ink: '#B0305C' },
]
const OUT_TILE = { bg: '#F2F2F5', ink: '#8D90A3' }

export function productIcon(product) {
  return kindOf(product)?.[1] ?? Package
}

export function productTile(product, { soldOut = false } = {}) {
  if (soldOut) return OUT_TILE
  // Ids do seed são múltiplos de 10; o nome distribui melhor as cores.
  const seed = [...displayName(product)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return TILES[seed % TILES.length]
}

// Categoria pelo tipo do produto; desconhecido: essencial ("*") = mercearia.
export function productCategory(product) {
  return kindOf(product)?.[2] ?? (isEssential(product) ? 'Mercearia' : 'Eletro')
}

export const CATEGORIES = ['Tudo', 'Eletro', 'Mercearia']
