import { useEffect, useMemo, useState } from 'react'
import { Heart, SlidersHorizontal, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../api'

function ListingsIndex({ searchTerm }) {
  const [listings, setListings] = useState([])
  const [includeTax, setIncludeTax] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api.get('/listings')
      .then(({ data }) => {
        if (active) {
          const results = Array.isArray(data)
            ? data
            : Array.isArray(data?.listings)
              ? data.listings
              : null
          if (!results) {
            throw new Error('Unexpected listings response format')
          }
          setListings(results)
          setError('')
        }
      })
      .catch(() => {
        if (active) {
          setError('We couldn’t load stays right now. Check that the Wanderlust API is running and try again.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const filteredListings = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase()
    if (!query) return listings

    return listings.filter((listing) =>
      [listing.title, listing.location, listing.country]
        .some((value) => String(value ?? '').toLocaleLowerCase().includes(query)),
    )
  }, [listings, searchTerm])

  return (
    <section aria-labelledby="listings-heading">
      <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#ff385c]">A world of stays</p>
          <h1 id="listings-heading" className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Find your next getaway
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Thoughtful places to stay, wherever you’re headed.
          </p>
        </div>

        <label className="inline-flex w-fit cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition hover:border-slate-300">
          <SlidersHorizontal size={17} className="text-slate-500" aria-hidden="true" />
          <span className="font-medium text-slate-700">Display total price</span>
          <input
            type="checkbox"
            checked={includeTax}
            onChange={(event) => setIncludeTax(event.target.checked)}
            className="peer sr-only"
            aria-label="Include estimated 18% GST in listing prices"
          />
          <span
            aria-hidden="true"
            className="relative h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-slate-900 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#ff385c] after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
          />
        </label>
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-label="Loading listings">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="animate-pulse">
              <div className="aspect-[1.08/1] rounded-2xl bg-slate-200" />
              <div className="mt-4 h-4 w-3/4 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {!loading && !error && filteredListings.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">No stays found</h2>
          <p className="mt-2 text-sm text-slate-500">Try another destination, location, or country.</p>
        </div>
      )}

      {!loading && !error && filteredListings.length > 0 && (
        <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredListings.map((listing) => {
            const price = Number(listing.price) || 0
            const displayedPrice = includeTax ? Math.round(price * 1.18) : price
            const location = [listing.location, listing.country].filter(Boolean).join(', ')

            return (
              <Link
                key={listing._id}
                to={`/listings/${listing._id}`}
                className="group min-w-0 text-inherit no-underline"
              >
                <div className="relative aspect-[1.08/1] overflow-hidden rounded-2xl bg-slate-100">
                  <img
                    src={listing.image?.url || 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1000&q=85'}
                    alt={listing.title ? `${listing.title} accommodation` : 'Wanderlust accommodation'}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    onError={(event) => {
                      event.currentTarget.src = 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1000&q=85'
                    }}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm">
                    Guest favorite
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm transition group-hover:text-[#ff385c]"
                  >
                    <Heart size={18} />
                  </span>
                </div>

                <div className="mt-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-[15px] font-semibold text-slate-900">{listing.title || 'A place to stay'}</h2>
                    <p className="mt-1 truncate text-sm text-slate-500">{location || 'Discover this destination'}</p>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 text-sm text-slate-800">
                    <Star size={14} fill="currentColor" />
                    <span>New</span>
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-700">
                  <span className="font-semibold">₹{displayedPrice.toLocaleString('en-IN')}</span>
                  <span> / night</span>
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {includeTax ? 'incl. 18% GST' : '+18% GST'}
                </p>
              </Link>
            )
          })}
        </div>
      )}

      {!loading && !error && searchTerm.trim() && filteredListings.length > 0 && (
        <p className="mt-8 text-center text-sm text-slate-500" aria-live="polite">
          Showing {filteredListings.length} {filteredListings.length === 1 ? 'stay' : 'stays'} for “{searchTerm.trim()}”
        </p>
      )}
    </section>
  )
}

export default ListingsIndex
