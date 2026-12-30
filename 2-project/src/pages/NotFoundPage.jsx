import { Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { PublicLayout } from '../components/layout/MainLayout'

export function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="min-h-[65vh] flex flex-col items-center justify-center text-center px-4">
        <p className="text-7xl sm:text-8xl font-display font-black neon-text-gradient">404</p>
        <h1 className="text-2xl font-display font-bold text-white mt-3">Sector Not Found</h1>
        <p className="text-sm text-slate-400 mt-2 max-w-md">
          The page you&apos;re looking for drifted off the PLAYNEX grid. Head back to base to keep
          playing.
        </p>
        <Link to="/" className="mt-6">
          <Button icon={Home}>Return Home</Button>
        </Link>
      </div>
    </PublicLayout>
  )
}
