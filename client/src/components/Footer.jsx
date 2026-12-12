import { Globe2 } from 'lucide-react'

const copyrightYear = new Date().getFullYear()

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <p>© {copyrightYear} Wanderlust, Inc. · Find a place to feel at home.</p>
        <div className="flex items-center gap-2">
          <Globe2 size={16} aria-hidden="true" />
          <span>English (IN)</span>
          <span className="px-1">·</span>
          <span>₹ INR</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
