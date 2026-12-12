import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../context/useAuth'

function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="py-16 text-center text-sm text-slate-500">Checking your session…</p>
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
          message: 'Please log in to create or edit a listing.',
        }}
      />
    )
  }

  return children
}

export default RequireAuth
