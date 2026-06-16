import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import MapView from '../components/MapView'
import { getEvent, getRoute, eventQrUrl } from '../api'
import { FEST_META, DEFAULT_ENTRY_ID } from '../constants'

/**
 * The page a fest visitor lands on after scanning an event's QR code.
 * Styled as a "festival pass" — event details on top, venue + directions
 * + a shareable QR on the stub below a perforated divider.
 */
export default function EventPage() {
  const { eventId } = useParams()
  const [event, setEvent] = useState(null)
  const [route, setRoute] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    setEvent(null)
    setRoute(null)
    getEvent(eventId)
      .then(setEvent)
      .catch((e) => setError(e.message))
  }, [eventId])

  async function handleDirections() {
    if (!event) return
    try {
      const r = await getRoute(DEFAULT_ENTRY_ID, event.location.id)
      setRoute(r)
    } catch (e) {
      setError(e.message)
    }
  }

  if (error) return <div className="state-message">{error}</div>
  if (!event) return <div className="state-message">Loading event…</div>

  const fest = FEST_META[event.fest] || { label: event.fest, color: '#6B7280' }

  return (
    <div className="event-page">
      <div className="pass-card">
        <div className="pass-top">
          <span className="fest-tag" style={{ background: fest.color }}>
            {fest.label}
          </span>
          <h1 className="event-title">{event.name}</h1>
          <p className="event-dept">{event.department}</p>
          <div className="event-meta-row">
            <div>
              <span className="meta-label">Date</span>
              {event.date}
            </div>
            <div>
              <span className="meta-label">Time</span>
              {event.start_time} – {event.end_time}
            </div>
          </div>
          <p className="event-desc">{event.description}</p>
        </div>

        <div className="pass-divider" />

        <div className="pass-bottom">
          <div className="venue-block">
            <div className="meta-label">Venue</div>
            <div className="venue-name">{event.location.name}</div>
            <button className="directions-button" onClick={handleDirections}>
              ↳ Get directions
            </button>
          </div>
          <div className="qr-block">
            <img src={eventQrUrl(event.id)} alt={`QR code linking to the ${event.name} page`} />
            <div className="qr-caption">SCAN TO SHARE</div>
          </div>
        </div>
      </div>

      {route && (
        <div className="route-card">
          <div className="route-map">
            <MapView
              locations={[
                { ...route.from, category: 'gate' },
                { ...route.to, category: event.location.category },
              ]}
              destinationId={route.to.id}
              route={route}
              center={[event.location.lat, event.location.lng]}
              zoom={16}
            />
          </div>
          <div className="route-info">
            <div>
              <span className="meta-label">Distance</span>
              {route.distance_m} m
            </div>
            <div>
              <span className="meta-label">Walking time</span>
              ~{route.eta_minutes} min
            </div>
            <div>
              <span className="meta-label">From</span>
              {route.from.name}
            </div>
          </div>
          <p className="route-note">{route.note}</p>
        </div>
      )}
    </div>
  )
}
