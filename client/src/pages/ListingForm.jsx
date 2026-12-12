import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ImagePlus } from 'lucide-react'
import api from '../api'

const getErrorMessage = (error, fallback) =>
  error.response?.data?.error || error.message || fallback

const emptyListing = {
  title: '',
  description: '',
  price: '',
  location: '',
  country: '',
}

function ListingForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [listing, setListing] = useState(emptyListing)
  const [listingOwner, setListingOwner] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [currentImage, setCurrentImage] = useState('')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadForm = async () => {
      setLoading(true)
      setError('')
      const currentUserRequest = api.get('/users/me')
        .then(({ data }) => data?.user || null)
        .catch(() => null)

      try {
        const [currentUser, listingResponse] = await Promise.all([
          currentUserRequest,
          isEdit ? api.get(`/listings/${id}`) : Promise.resolve(null),
        ])
        if (!active) return

        setUser(currentUser)
        if (isEdit) {
          if (!listingResponse?.data?.listing) throw new Error('The listing response was incomplete.')
          const item = listingResponse.data.listing
          setListing({
            title: item.title || '',
            description: item.description || '',
            price: item.price ?? '',
            location: item.location || '',
            country: item.country || '',
          })
          setListingOwner(item.owner || null)
          setCurrentImage(item.image?.url || '')
        }
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError, 'Could not load this listing.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadForm()

    return () => {
      active = false
    }
  }, [id, isEdit])

  const isOwner = Boolean(
    user?.id &&
    listingOwner?._id &&
    String(user.id) === String(listingOwner._id),
  )

  const handleChange = (event) => {
    const { name, value } = event.target
    setListing((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSaving(true)

    const formData = new FormData()
    Object.entries(listing).forEach(([name, value]) => {
      if (['owner', '_id'].includes(name)) return
      formData.append(`listing[${name}]`, String(value))
    })
    if (imageFile) formData.append('listing[image]', imageFile)

    try {
      const { data } = isEdit
        ? await api.put(`/listings/${id}`, formData)
        : await api.post('/listings', formData)
      const listingId = data?.listing?._id || id
      navigate(`/listings/${listingId}`)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not save this listing.'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="py-16 text-center text-sm text-slate-500">Loading listing form…</p>
  }

  if (error && isEdit) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800" role="alert">
        {error}
      </section>
    )
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 p-8 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">Log in to continue</h1>
        <p className="mt-2 text-sm text-slate-600">You need an account to {isEdit ? 'edit this listing' : 'create a listing'}.</p>
        <a href="http://localhost:5000/user/login" className="mt-5 inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white no-underline">
          Log in
        </a>
      </section>
    )
  }

  if (isEdit && !isOwner) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 p-8 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">You can’t edit this listing</h1>
        <p className="mt-2 text-sm text-slate-600">Only the listing owner can make changes.</p>
        <Link to={`/listings/${id}`} className="mt-5 inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white no-underline">
          View listing
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-3xl">
      <Link to={isEdit ? `/listings/${id}` : '/'} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 no-underline hover:text-slate-900">
        <ArrowLeft size={16} /> {isEdit ? 'Back to listing' : 'Back to stays'}
      </Link>

      <div className="mt-5">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ff385c]">Wanderlust host</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          {isEdit ? 'Edit your listing' : 'Create a new listing'}
        </h1>
        <p className="mt-2 text-sm text-slate-500">Add the details guests need to find their next stay.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5 rounded-2xl border border-slate-200 p-5 shadow-sm sm:p-8">
        <label className="block text-sm font-semibold text-slate-800">
          Listing title
          <input
            required
            name="title"
            value={listing.title}
            onChange={handleChange}
            maxLength={120}
            placeholder="A quiet cabin by the lake"
            className="mt-2 block w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </label>

        <label className="block text-sm font-semibold text-slate-800">
          Description
          <textarea
            required
            name="description"
            value={listing.description}
            onChange={handleChange}
            rows={5}
            placeholder="What makes this place special?"
            className="mt-2 block w-full resize-y rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-800">
            Price per night (₹)
            <input
              required
              type="number"
              min="0"
              step="1"
              name="price"
              value={listing.price}
              onChange={handleChange}
              placeholder="5000"
              className="mt-2 block w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-800">
            Country
            <input
              required
              name="country"
              value={listing.country}
              onChange={handleChange}
              placeholder="India"
              className="mt-2 block w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </label>
        </div>

        <label className="block text-sm font-semibold text-slate-800">
          Location
          <input
            required
            name="location"
            value={listing.location}
            onChange={handleChange}
            placeholder="Manali, Himachal Pradesh"
            className="mt-2 block w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />
        </label>

        <div>
          <label htmlFor="listing-image" className="block text-sm font-semibold text-slate-800">
            Cover image <span className="font-normal text-slate-500">(optional)</span>
          </label>
          {currentImage && !imageFile && (
            <img src={currentImage} alt="Current listing cover" className="mt-3 aspect-[2/1] max-h-64 w-full rounded-xl object-cover" />
          )}
          <label
            htmlFor="listing-image"
            className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 px-4 py-4 text-sm text-slate-600 transition hover:border-slate-500 hover:bg-slate-50"
          >
            <ImagePlus size={20} className="text-slate-500" />
            <span>{imageFile ? imageFile.name : 'Choose a JPG, PNG, or JPEG image to upload'}</span>
          </label>
          <input
            id="listing-image"
            type="file"
            accept="image/jpeg,image/png"
            onChange={(event) => setImageFile(event.target.files?.[0] || null)}
            className="sr-only"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Link
            to={isEdit ? `/listings/${id}` : '/'}
            className="rounded-full border border-slate-300 px-6 py-3 text-center text-sm font-semibold text-slate-700 no-underline transition hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#ff385c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#e31c5f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create listing'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default ListingForm
