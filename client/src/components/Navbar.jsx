import { useState } from 'react'
import { Globe2, Menu, Search, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import useAuth from '../context/useAuth'

function Navbar({ searchTerm, onSearchChange }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const { user, loading, logout } = useAuth()

  const handleLogout = async () => {
    setLogoutError('')
    try {
      await logout()
      setMenuOpen(false)
    } catch (error) {
      setLogoutError(error.response?.data?.error || 'Unable to log out. Please try again.')
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[82px] max-w-[1440px] items-center justify-between gap-5 px-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 text-[#ff385c] no-underline"
          aria-label="Wanderlust home"
        >
          <Globe2 size={32} strokeWidth={2.6} />
          <span className="hidden text-[22px] font-bold tracking-tight sm:inline">wanderlust</span>
        </Link>

        <label className="mx-auto flex h-12 w-full max-w-[440px] items-center rounded-full border border-slate-200 bg-white px-4 shadow-sm transition hover:shadow-md focus-within:ring-2 focus-within:ring-[#ff385c]/20">
          <Search className="mr-3 shrink-0 text-[#ff385c]" size={19} aria-hidden="true" />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search destinations"
            aria-label="Search by title, location, or country"
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500"
          />
          <span className="hidden border-l border-slate-200 pl-3 text-xs font-medium text-slate-500 sm:block">
            Explore stays
          </span>
        </label>

        <nav className="hidden shrink-0 items-center gap-1 md:flex" aria-label="Main navigation">
          <Link
            to="/listings/new"
            className="rounded-full px-4 py-3 text-sm font-semibold text-slate-700 no-underline transition hover:bg-slate-100"
          >
            Create listing
          </Link>
          {!loading && (user ? (
            <div className="ml-1 flex items-center gap-2 rounded-full border border-slate-200 p-1 shadow-sm">
              <span className="px-3 text-sm font-semibold text-slate-700">@{user.username}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="ml-1 flex items-center gap-1 rounded-full border border-slate-200 p-1 shadow-sm">
              <Link
                to="/login"
                className="rounded-full px-3 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white no-underline transition hover:bg-slate-700"
              >
                Sign up
              </Link>
            </div>
          ))}
        </nav>

        <button
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition hover:shadow-md md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {menuOpen && (
        <nav className="border-t border-slate-100 bg-white px-5 py-3 shadow-lg md:hidden" aria-label="Mobile navigation">
          <Link
            to="/listings/new"
            className="block rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 no-underline hover:bg-slate-50"
          >
            Create listing
          </Link>
          {!loading && (user ? (
            <>
              <p className="px-3 py-3 text-sm font-semibold text-slate-700">@{user.username}</p>
              <button
                type="button"
                onClick={handleLogout}
                className="block w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 no-underline hover:bg-slate-50"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 no-underline hover:bg-slate-50"
              >
                Sign up
              </Link>
            </>
          ))}
        </nav>
      )}
      {logoutError && (
        <p role="alert" className="border-t border-rose-100 bg-rose-50 px-5 py-2 text-center text-sm text-rose-800">
          {logoutError}
        </p>
      )}
    </header>
  )
}

export default Navbar
