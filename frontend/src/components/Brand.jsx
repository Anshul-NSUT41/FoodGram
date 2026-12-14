function Brand({ compact = false }) {
  return (
    <span className={`brand${compact ? ' brand--compact' : ''}`}>
      <span className="brand-mark" aria-hidden="true">F</span>
      <span>FoodGram</span>
    </span>
  )
}

export default Brand
