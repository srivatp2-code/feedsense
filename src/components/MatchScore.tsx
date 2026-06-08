import './MatchScore.css'

/** Big, bold match percentage with color thresholding (PRD §5.2). */
export function MatchScore({ score }: { score: number }) {
  const pct = Math.round(score * 100)
  const tone = score >= 0.75 ? 'match-high' : score >= 0.5 ? 'match-mid' : 'match-low'

  return (
    <div className="ms" role="img" aria-label={`${pct} percent match`}>
      <div className={`ms-value num ${tone}`}>
        {pct}
        <span className="ms-pct">%</span>
      </div>
      <div className="ms-label eyebrow">Match</div>
    </div>
  )
}
