export default function LoadingSkeleton({ rows = 6, chart = false }) {
  return (
    <div className="skeleton-wrap" aria-label="Loading">
      {chart && <div className="skeleton skeleton-chart" />}
      {Array.from({ length: rows }).map((_, index) => (
        <div className="skeleton skeleton-row" key={index} />
      ))}
    </div>
  )
}
