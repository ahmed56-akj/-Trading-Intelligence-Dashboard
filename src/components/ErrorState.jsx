import { RotateCcw } from 'lucide-react'

export default function ErrorState({ message = 'Unable to load market data.', retry }) {
  return (
    <div className="error-state" role="alert">
      <p>{message}</p>
      {retry && (
        <button className="btn secondary" type="button" onClick={retry}>
          <RotateCcw size={16} /> Retry
        </button>
      )}
    </div>
  )
}
