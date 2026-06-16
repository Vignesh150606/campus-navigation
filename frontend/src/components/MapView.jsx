import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { CATEGORY_META } from '../constants'

// Center of SSN College of Engineering campus (Kalavakkam, OMR).
export const CAMPUS_CENTER = [12.7508, 80.1985]

function markerIcon(category, isDestination) {
  const color = CATEGORY_META[category]?.color || '#6B7280'
  const cls = isDestination ? 'campus-marker destination' : 'campus-marker'
  const size = isDestination ? 22 : 16
  return L.divIcon({
    className: '',
    html: `<div class="${cls}" style="background:${color}"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

// Re-centers/zooms the map whenever a route is computed, so both endpoints
// of the walk are visible.
function FitToRoute({ route }) {
  const map = useMap()
  useEffect(() => {
    if (route?.path?.length) {
      const bounds = L.latLngBounds(route.path.map((p) => [p.lat, p.lng]))
      map.fitBounds(bounds, { padding: [48, 48] })
    }
  }, [route, map])
  return null
}

/**
 * Campus map. Renders location markers (colored by category), an optional
 * highlighted destination marker, and an optional route polyline.
 *
 * Phase 3 note: the route line is a straight 2-point line from the backend's
 * placeholder /api/route endpoint. Phase 5 will swap this for a multi-point
 * path that follows real campus walkways — MapView itself won't need to
 * change since it just draws whatever points are in `route.path`.
 */
export default function MapView({ locations = [], destinationId, route, onSelect, center, zoom = 17 }) {
  return (
    <MapContainer
      center={center || CAMPUS_CENTER}
      zoom={zoom}
      style={{ height: '100%', width: '100%' }}
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {locations.map((loc) => (
        <Marker
          key={loc.id}
          position={[loc.lat, loc.lng]}
          icon={markerIcon(loc.category, loc.id === destinationId)}
          eventHandlers={{ click: () => onSelect && onSelect(loc) }}
        >
          <Popup>{loc.name}</Popup>
        </Marker>
      ))}

      {route?.path?.length >= 2 && (
        <Polyline
          positions={route.path.map((p) => [p.lat, p.lng])}
          pathOptions={{ color: '#FF8A1E', weight: 4, dashArray: '6 8' }}
        />
      )}

      {route && <FitToRoute route={route} />}
    </MapContainer>
  )
}
