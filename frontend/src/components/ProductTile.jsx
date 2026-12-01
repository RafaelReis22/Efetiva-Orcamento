import { productIcon, productTile } from '../lib/products'

// Bloco colorido com o ícone do produto (cards, carrinho, recibo, ranking).
export default function ProductTile({ product, size = 48, iconSize, soldOut = false, className = '' }) {
  const Icon = productIcon(product)
  const { bg, ink } = productTile(product, { soldOut })
  const fill = className !== ''
  return (
    <div
      className={`eo-tile ${className}`}
      style={{ background: bg, width: fill ? undefined : size, height: fill ? undefined : size }}
      aria-hidden="true"
    >
      <Icon size={iconSize ?? Math.round(size * 0.5)} color={ink} strokeWidth={1.6} />
    </div>
  )
}
