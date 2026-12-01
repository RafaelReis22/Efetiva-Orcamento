// Seletor de quantidade com limites (estoque disponível).
export default function Stepper({ value, onChange, min = 1, max = Infinity, label, disabled = false }) {
  const clamp = (n) => Math.min(Math.max(Number.isFinite(n) ? n : min, min), max)
  return (
    <div className="eo-stepper">
      <button
        type="button"
        aria-label={`Diminuir ${label}`}
        disabled={disabled || value <= min}
        onClick={() => onChange(clamp(value - 1))}
      >
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        aria-label={`Quantidade de ${label}`}
        min={min}
        max={Number.isFinite(max) ? max : undefined}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(clamp(parseInt(e.target.value, 10)))}
      />
      <button
        type="button"
        aria-label={`Aumentar ${label}`}
        disabled={disabled || value >= max}
        onClick={() => onChange(clamp(value + 1))}
      >
        +
      </button>
    </div>
  )
}
