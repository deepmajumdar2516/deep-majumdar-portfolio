import { useVisitorCounter } from '../hooks/useVisitorCounter'

export default function VisitorCounter() {
  const { count, isLiveAnalytics } = useVisitorCounter()

  if (count === null) return null

  return (
    <div
      className="visitor-counter"
      title={isLiveAnalytics ? 'Verified portfolio visits' : 'Local browser visit count (connect Supabase for live analytics)'}
    >
      <span className="visitor-dot" aria-hidden="true" />
      <span>
        Visits: <strong>{count.toLocaleString()}</strong>
      </span>
    </div>
  )
}
