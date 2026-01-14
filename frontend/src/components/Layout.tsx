import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, Home, Package, MapPin, Users, LogOut, History, Layers } from 'lucide-react'

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path: string) => location.pathname === path

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/assets', label: 'Activos', icon: Package },
    { path: '/locations', label: 'Ubicaciones', icon: MapPin },
    { path: '/areas', label: 'Áreas', icon: Layers },
    { path: '/users', label: 'Usuarios', icon: Users },
    { path: '/activity-logs', label: 'Registros de Actividad', icon: History },
  ]

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed inset-y-0 left-0 z-50 w-64 bg-primary-900 text-white transition-transform duration-300 md:relative md:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-6 border-b border-primary-800">
            <h1 className="text-2xl font-bold">AM System</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden"
            >
              <X size={24} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-8">
            <ul className="space-y-2">
              {menuItems.map(({ path, label, icon: Icon }) => (
                <li key={path}>
                  <Link
                    to={path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive(path)
                        ? 'bg-primary-700 text-white'
                        : 'text-primary-100 hover:bg-primary-800'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-primary-800">
            <button
              onClick={() => {
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                navigate('/login')
              }}
              className="flex items-center gap-3 w-full px-4 py-3 text-primary-100 hover:bg-primary-800 rounded-lg transition-colors"
            >
              <LogOut size={20} />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden"
          >
            <Menu size={24} />
          </button>
          <div className="flex-1 ml-4">
            <h2 className="text-xl font-semibold text-gray-800">IT Asset Management System</h2>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
