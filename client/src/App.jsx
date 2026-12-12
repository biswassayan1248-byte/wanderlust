import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { useState } from 'react'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import ListingDetail from './pages/ListingDetail'
import ListingForm from './pages/ListingForm'
import ListingsIndex from './pages/ListingsIndex'

function AppLayout() {
  const [searchTerm, setSearchTerm] = useState('')

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar searchTerm={searchTerm} onSearchChange={setSearchTerm} />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 pb-14 pt-8 sm:px-8 lg:px-12">
        <Routes>
          <Route path="/" element={<ListingsIndex searchTerm={searchTerm} />} />
          <Route path="/listings/new" element={<ListingForm />} />
          <Route path="/listings/:id/edit" element={<ListingForm />} />
          <Route path="/listings/:id" element={<ListingDetail />} />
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
