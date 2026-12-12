import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth'

function Signup() {
  const { signup } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const signupState = location.state?.from ? location.state : undefined

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signup({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      })
      const returnPath = location.state?.from?.pathname
      navigate(returnPath?.startsWith('/') && !returnPath.startsWith('//') ? returnPath : '/', { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to create your account. Please check your details and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-md py-5">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ff385c]">Join the journey</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">Sign up to host a stay or share your travel experience.</p>

        {error && (
          <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-slate-800">
            Username
            <input
              autoComplete="username"
              required
              name="username"
              value={form.username}
              onChange={handleChange}
              className="mt-2 block w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-800">
            Email
            <input
              autoComplete="email"
              type="email"
              required
              name="email"
              value={form.email}
              onChange={handleChange}
              className="mt-2 block w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-800">
            Password
            <input
              autoComplete="new-password"
              type="password"
              required
              name="password"
              value={form.password}
              onChange={handleChange}
              className="mt-2 block w-full rounded-xl border border-slate-300 px-4 py-3 font-normal outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#ff385c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#e31c5f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Creating account…' : 'Sign up'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" state={signupState} className="font-semibold text-slate-900 underline underline-offset-2">
            Log in
          </Link>
        </p>
      </div>
    </section>
  )
}

export default Signup
