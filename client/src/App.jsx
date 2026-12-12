import { useState } from 'react'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import ListingsIndex from './pages/ListingsIndex'

function App() {
  const [searchTerm, setSearchTerm] = useState('')

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar searchTerm={searchTerm} onSearchChange={setSearchTerm} />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 pb-14 pt-8 sm:px-8 lg:px-12">
        <ListingsIndex searchTerm={searchTerm} />
      </main>
      <Footer />
    </div>
  )
}

export default App
