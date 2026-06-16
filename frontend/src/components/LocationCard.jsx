import { CATEGORY_META } from '../constants'

export default function LocationCard({ location, onSelect, onDirections, eta }) {
  const meta = CATEGORY_META[location.category] || {}
  return (
    <div className="location-card" onClick={() => onSelect(location)}>
      <span className="location-dot" style={{ background: meta.color }} />
      <div className="location-info">
        <div className="location-name">{location.name}</div>
        <div className="location-sub">{location.department || meta.label}</div>
      </div>
      {eta != null && (
        <div className="location-meta">
          {eta}<br />min walk
        </div>
      )}
      <button
        className="go-button"
        onClick={(e) => {
          e.stopPropagation()
          onDirections(location)
        }}
      >
        Directions
      </button>
    </div>
  )
}
