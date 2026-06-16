import { useEffect, useMemo, useState } from 'react'
import MapView from '../components/MapView'
import SearchBar from '../components/SearchBar'
import CategoryChips from '../components/CategoryChips'
import LocationCard from '../components/LocationCard'
import { getLocations, searchLocations, getRoute } from '../api'
import { DEFAULT_ENTRY_ID } from '../constants'

export default function Home() {
  const [locations, setLocations] = useState([])
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [category, setCategory] = useState(null)
  const [destination, setDestination] = useState(null)
  const [route, setRoute] = useState(null)
  const [error, setError] = useState(null)

  // Phase 2 data load — full location list for the map.
  useEffect(() => {
    getLocations()
      .then(setLocations)
      .catch((e) => setError(e.message))
  }, [])

  // Debounced search-as-you-type against /api/locations/search.
  useEffect(() => {
    if (!query.trim()) {
      setSearchResults(null)
      return
    }
    const handle = setTimeout(() => {
      searchLocations(query)
        .then(setSearchResults)
        .catch((e) => setError(e.message))
    }, 250)
    return () => clearTimeout(handle)
  }, [query])

  const visibleLocations = useMemo(() => {
    if (category) return locations.filter((l) => l.category === category)
    return locations
  }, [locations, category])

  const listItems = searchResults !== null ? searchResults : visibleLocations

  async function handleDirections(loc) {
    try {
      const r = await getRoute(DEFAULT_ENTRY_ID, loc.id)
      setRoute(r)
      setDestination(loc.id)
    } catch (e) {
      setError(e.message)
    }
  }

  function handleSelect(loc) {
    setDestination(loc.id)
  }

  return (
    <div className="home">
      <div className="map-layer">
        <MapView
          locations={locations}
          destinationId={destination}
          route={route}
          onSelect={handleSelect}
        />
      </div>

      <div className="search-overlay">
        <SearchBar value={query} onChange={setQuery} />
        {searchResults === null && <CategoryChips active={category} onChange={setCategory} />}
      </div>

      <div className={`results-sheet ${listItems.length === 0 && !error ? 'empty' : ''}`}>
        <div className="sheet-handle" />
        <div className="sheet-title">
          {searchResults !== null ? `Results for "${query}"` : 'Campus locations'}
        </div>
        <div className="sheet-list">
          {error && <div className="state-message">{error}</div>}
          {!error && listItems.length === 0 && query.trim() && (
            <div className="state-message">No matches. Try a different search.</div>
          )}
          {listItems.map((loc) => (
            <LocationCard
              key={loc.id}
              location={loc}
              onSelect={handleSelect}
              onDirections={handleDirections}
              eta={route && destination === loc.id ? route.eta_minutes : null}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
