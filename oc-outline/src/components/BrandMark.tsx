export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand-mark" aria-hidden={compact ? undefined : true}>
      <div className="brand-mark__glyph">
        <span className="brand-mark__dot" />
      </div>
      {!compact && <span className="brand-mark__text">织章</span>}
    </div>
  )
}
