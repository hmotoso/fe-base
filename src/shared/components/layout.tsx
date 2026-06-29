import { Link, Outlet } from 'react-router'

export default function Layout() {
  return (
    <div className="bg-background text-foreground min-h-screen">
      <nav className="flex gap-4 border-b px-6 py-3 text-sm">
        <Link to="/" className="[&.active]:text-primary font-medium">
          Home
        </Link>
        <Link to="/posts" className="[&.active]:text-primary font-medium">
          Posts
        </Link>
        <Link to="/vehicles" className="[&.active]:text-primary font-medium">
          Veículos
        </Link>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
