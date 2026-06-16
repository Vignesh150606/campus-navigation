export default function SearchBar({ value, onChange, placeholder }) {
  return (
    <div className="search-box">
      <span className="search-icon" aria-hidden="true">⌕</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || 'Search buildings, departments, events…'}
        aria-label="Search campus"
      />
    </div>
  )
}
