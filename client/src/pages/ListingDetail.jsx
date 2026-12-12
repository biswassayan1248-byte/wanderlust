import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Star, Trash2 } from 'lucide-react'
import api from '../api'

const getErrorMessage = (error, fallback) =>
  error.response?.data?.error || error.message || fallback

function ListingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [listing, setListing] = useState(null)
  const [user, setUser] = useState(null)
  const [loadedId, setLoadedId] = useState(null)
  const [error, setError] = useState('')
  const [review, setReview] = useState({ rating: '5', comment: '' })
  const [reviewError, setReviewError] = useState('')
  const [reviewBusy, setReviewBusy] = useState(false)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const loadListing = useCallback(async () => {
    const { data } = await api.get(`/listings/${id}`)
    if (!data?.listing) throw new Error('The listing response was incomplete.')
    setListing(data.listing)
  }, [id])

  useEffect(() => {
    let active = true

    api.get(`/listings/${id}`)
      .then(({ data }) => {
        if (!data?.listing) throw new Error('The listing response was incomplete.')
        if (active) {
          setListing(data.listing)
          setError('')
          setLoadedId(id)
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getErrorMessage(requestError, 'Could not load this listing.'))
          setLoadedId(id)
        }
      })

    api.get('/users/me')
      .then(({ data }) => {
        if (active) setUser(data?.user || null)
      })
      .catch(() => {
        if (active) setUser(null)
      })

    return () => {
      active = false
    }
  }, [id])

  const isOwner = Boolean(
    user?.id &&
    listing?.owner?._id &&
    String(user.id) === String(listing.owner._id),
  )

  const handleReviewSubmit = async (event) => {
    event.preventDefault()
    setReviewError('')
    setReviewBusy(true)
    try {
      await api.post(`/listings/${id}/reviews`, {
        review: {
          rating: Number(review.rating),
          comment: review.comment.trim(),
        },
      })
      setReview({ rating: '5', comment: '' })
      await loadListing()
    } catch (requestError) {
      setReviewError(getErrorMessage(requestError, 'Could not submit your review.'))
    } finally {
      setReviewBusy(false)
    }
  }

  const handleReviewDelete = async (reviewId) => {
    setReviewError('')
    try {
      await api.delete(`/listings/${id}/reviews/${reviewId}`)
      await loadListing()
    } catch (requestError) {
      setReviewError(getErrorMessage(requestError, 'Could not delete this review.'))
    }
  }

  const handleListingDelete = async () => {
    if (!window.confirm('Delete this listing? This action cannot be undone.')) return

    setDeleteBusy(true)
    try {
      await api.delete(`/listings/${id}`)
      navigate('/')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not delete this listing.'))
      setDeleteBusy(false)
    }
  }

  if (loadedId !== id) {
    return <p className="py-16 text-center text-sm text-slate-500">Loading listing…</p>
  }

  if (error || !listing) {
    return (
      <section className="mx-auto max-w-3xl py-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 no-underline hover:text-slate-900">
          <ArrowLeft size={16} /> Back to stays
        </Link>
        <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error || 'Listing not found.'}
        </p>
      </section>
    )
  }

  const reviews = Array.isArray(listing.reviews) ? listing.reviews : []
  const ownerName = listing.owner?.username || 'Wanderlust host'
  const location = [listing.location, listing.country].filter(Boolean).join(', ')

  return (
    <article className="mx-auto max-w-5xl">
      <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 no-underline hover:text-slate-900">
        <ArrowLeft size={16} /> Back to stays
      </Link>

      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{listing.title}</h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
            <MapPin size={16} className="shrink-0" />
            {location || 'Location not specified'}
          </p>
        </div>
        {isOwner && (
          <div className="flex gap-2">
            <Link
              to={`/listings/${id}/edit`}
              className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 no-underline transition hover:bg-slate-50"
            >
              Edit listing
            </Link>
            <button
              type="button"
              onClick={handleListingDelete}
              disabled={deleteBusy}
              className="rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              {deleteBusy ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-3xl bg-slate-100">
        <img
          src={listing.image?.url || 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1400&q=85'}
          alt={listing.title}
          className="max-h-[560px] min-h-64 w-full object-cover"
        />
      </div>

      <div className="grid gap-10 py-8 md:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="border-b border-slate-200 pb-6">
            <h2 className="text-xl font-semibold text-slate-900">Hosted by {ownerName}</h2>
            <p className="mt-2 text-sm text-slate-500">{location || 'A Wanderlust destination'}</p>
          </div>
          <div className="py-6">
            <h2 className="text-lg font-semibold text-slate-900">About this place</h2>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-slate-600">
              {listing.description || 'The host has not added a description yet.'}
            </p>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-slate-200 p-6 shadow-sm">
          <p className="text-2xl font-semibold text-slate-900">
            ₹{(Number(listing.price) || 0).toLocaleString('en-IN')}
            <span className="text-base font-normal text-slate-500"> / night</span>
          </p>
          <p className="mt-2 text-xs text-slate-500">+18% GST</p>
          <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
            <Star size={16} fill="currentColor" />
            {reviews.length ? `${reviews.length} guest ${reviews.length === 1 ? 'review' : 'reviews'}` : 'New listing'}
          </div>
        </aside>
      </div>

      <section className="border-t border-slate-200 py-8" aria-labelledby="reviews-heading">
        <h2 id="reviews-heading" className="text-2xl font-semibold text-slate-900">Guest reviews</h2>

        {user ? (
          <form onSubmit={handleReviewSubmit} className="mt-6 max-w-2xl rounded-2xl border border-slate-200 p-5">
            <h3 className="text-base font-semibold text-slate-900">Share your experience</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-[150px_1fr]">
              <label className="text-sm font-medium text-slate-700">
                Rating
                <select
                  value={review.rating}
                  onChange={(event) => setReview((current) => ({ ...current, rating: event.target.value }))}
                  className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-slate-500"
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>{rating} {rating === 1 ? 'star' : 'stars'}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Your review
                <textarea
                  required
                  minLength={1}
                  maxLength={2000}
                  rows={3}
                  value={review.comment}
                  onChange={(event) => setReview((current) => ({ ...current, comment: event.target.value }))}
                  className="mt-2 block w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-slate-500"
                  placeholder="What did you enjoy about your stay?"
                />
              </label>
            </div>
            {reviewError && <p role="alert" className="mt-3 text-sm text-rose-700">{reviewError}</p>}
            <button
              type="submit"
              disabled={reviewBusy}
              className="mt-4 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
            >
              {reviewBusy ? 'Submitting…' : 'Submit review'}
            </button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-slate-600">
            <a href="http://localhost:5000/user/login" className="font-semibold text-slate-900 underline">Log in</a>
            {' '}to leave a review.
          </p>
        )}

        {reviewError && !user && <p role="alert" className="mt-3 text-sm text-rose-700">{reviewError}</p>}

        {reviews.length ? (
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {reviews.map((item) => {
              const isReviewAuthor = Boolean(user?.id && item.author?._id && String(user.id) === String(item.author._id))
              return (
                <article key={item._id} className="rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900">{item.author?.username || 'Guest'}</p>
                      <p className="mt-1 flex items-center gap-1 text-sm text-amber-600">
                        <Star size={14} fill="currentColor" /> {item.rating} / 5
                      </p>
                    </div>
                    {isReviewAuthor && (
                      <button
                        type="button"
                        onClick={() => handleReviewDelete(item._id)}
                        aria-label="Delete your review"
                        className="rounded-full p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                  <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">{item.comment}</p>
                </article>
              )
            })}
          </div>
        ) : (
          <p className="mt-6 text-sm text-slate-500">No reviews yet. Be the first to share your experience.</p>
        )}
      </section>
    </article>
  )
}

export default ListingDetail
