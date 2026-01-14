import { useEffect, useState } from 'react'
import { Package, MapPin, Users, Activity } from 'lucide-react'
import { healthAPI, assetsAPI, locationsAPI, usersAPI } from '../services/api'
import { HealthResponse } from '../types'

const StatCard = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
}) => (
  <div className="bg-white rounded-lg shadow p-6 flex items-center gap-4">
    <div className="text-primary-600 bg-primary-100 p-3 rounded-lg">{icon}</div>
    <div>
      <p className="text-gray-600 text-sm">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
)

export const Dashboard = () => {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [stats, setStats] = useState({ assets: 0, locations: 0, users: 0 })

  useEffect(() => {
    const loadData = async () => {
      try {
        const [healthData, assetsData, locationsData, usersData] = await Promise.all([
          healthAPI.check(),
          assetsAPI.getAll(100, 0),
          locationsAPI.getAll(100, 0),
          usersAPI.getAll(100, 0),
        ])

        if (healthData) {
          setHealth(healthData)
        }

        console.log('Dashboard data loaded:', { assetsData, locationsData, usersData })

        setStats({
          assets: assetsData?.total || 0,
          locations: locationsData?.total || 0,
          users: usersData?.total || 0,
        })
      } catch (error) {
        console.error('Error loading dashboard data:', error)
        // Fallback values
        setStats({ assets: 0, locations: 0, users: 0 })
      }
    }

    loadData()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Bienvenido al Sistema de Gestión de Activos IT</p>
      </div>

      {/* System Status */}
      {health && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <Activity className="text-blue-600" size={20} />
            <div>
              <p className="font-semibold text-blue-900">Estado del Sistema</p>
              <p className="text-sm text-blue-700">
                {health.app} v{health.version} - Ambiente: {health.environment}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={<Package size={24} />}
          label="Activos Totales"
          value={stats.assets}
        />
        <StatCard
          icon={<MapPin size={24} />}
          label="Ubicaciones"
          value={stats.locations}
        />
        <StatCard
          icon={<Users size={24} />}
          label="Usuarios"
          value={stats.users}
        />
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Inicio Rápido</h3>
          <ul className="space-y-2 text-gray-600">
            <li>✓ Gestiona activos IT en tu organización</li>
            <li>✓ Registra ubicaciones y asignaciones</li>
            <li>✓ Administra usuarios y departamentos</li>
            <li>✓ Historial de cambios con auditoría</li>
          </ul>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Funcionalidades</h3>
          <ul className="space-y-2 text-gray-600">
            <li>✓ CRUD completo de activos</li>
            <li>✓ Búsqueda y filtrado avanzado</li>
            <li>✓ Exportación a CSV y Excel</li>
            <li>✓ Auditoría de cambios</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
