import { Outlet, NavLink } from 'react-router-dom'

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <NavLink to="/" className="brand">
          <span className="brand-mark" />
          <span>SSN Navigator</span>
        </NavLink>
        <nav style={{ display:'flex', gap:6 }}>
          <NavLink to="/events">Fest Schedule</NavLink>
          <NavLink to="/admin" style={{ opacity: 0.6 }}>Admin</NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
