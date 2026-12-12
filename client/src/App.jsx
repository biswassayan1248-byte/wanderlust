import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useState } from 'react'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import RequireAuth from './components/RequireAuth'
import ListingDetail from './pages/ListingDetail'
import ListingForm from './pages/ListingForm'
import ListingsIndex from './pages/ListingsIndex'
import Login from './pages/Login'
import Signup from './pages/Signup'

function AppLayout() {
  const [searchTerm, setSearchTerm] = useState('')

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar searchTerm={searchTerm} onSearchChange={setSearchTerm} />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 pb-14 pt-8 sm:px-8 lg:px-12">
        <Routes>
          <Route path="/" element={<ListingsIndex searchTerm={searchTerm} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/listings/new"
            element={<RequireAuth><ListingForm /></RequireAuth>}
          />
          <Route
            path="/listings/:id/edit"
            element={<RequireAuth><ListingForm /></RequireAuth>}
          />
          <Route path="/listings/:id" element={<ListingDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}

export default App
