import { useEffect, useState } from 'react'
import { auditLogAPI, usersAPI, locationsAPI, areasAPI } from '../services/api'
import { AuditLog, User, Location, Area } from '../types'
import toast from 'react-hot-toast'
import { ChevronDown } from 'lucide-react'

export const ActivityLogs = () => {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [areas, setAreas] = useState<Area[]>([])
  const [pagination, setPagination] = useState({ total: 0, currentPage: 1, pageSize: 10 })
  const [loading, setLoading] = useState(true)
  const [filterEntity, setFilterEntity] = useState('')
  const [filterAction, setFilterAction] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [selectedLogId, setSelectedLogId] = useState<number | null>(null)

  useEffect(() => {
    loadUsers()
    loadLocations()
    loadAreas()
    loadLogs(1)
  }, [filterEntity, filterAction, searchTerm, startDate, endDate])

  const loadUsers = async () => {
    try {
      const data = await usersAPI.getAll(100, 0)
      if (data && data.data) {
        setUsers(data.data)
      }
    } catch (error) {
      console.error('Error loading users:', error)
    }
  }

  const loadLocations = async () => {
    try {
      const data = await locationsAPI.getAll(100, 0)
      if (data && data.data) {
        setLocations(data.data)
      }
    } catch (error) {
      console.error('Error loading locations:', error)
    }
  }

  const loadAreas = async () => {
    try {
      const data = await areasAPI.getAll(100, 0)
      if (data && data.data) {
        setAreas(data.data)
      }
    } catch (error) {
      console.error('Error loading areas:', error)
    }
  }

  const getUserName = (userId?: number): string => {
    if (!userId) return 'Sistema'
    const user = users.find(u => u.id === userId)
    return user ? `${user.first_name} ${user.last_name}` : `Usuario ${userId}`
  }

  const getLocationName = (locationId?: number): string => {
    if (!locationId) return '-'
    const location = locations.find(l => l.id === locationId)
    return location ? `${location.building} - ${location.floor} - ${location.area}` : `Ubicación ${locationId}`
  }

  const formatCellValue = (key: string, value: any): string => {
    if (value === null || value === undefined) return '-'
    if (key === 'assigned_user_id') return getUserName(value)
    if (key === 'location_id') return getLocationName(value)
    if (key === 'area_id') return getAreaName(value)
    if (key === 'manager_id') return getUserName(value)
    if (key === 'acquisition_cost' && typeof value === 'number') return `$${value.toFixed(2)}`
    if (typeof value === 'boolean') return value ? 'Sí' : 'No'
    return String(value)
  }

  const getAreaName = (areaId?: number): string => {
    if (!areaId) return '-'
    const area = areas.find(a => a.id === areaId)
    return area ? area.name : `Área ${areaId}`
  }

  const loadLogs = async (page: number) => {
    setLoading(true)
    try {
      const offset = (page - 1) * 10
      const filters: Record<string, any> = {}
      if (filterEntity) filters.entity_type = filterEntity
      if (filterAction) filters.action = filterAction
      if (searchTerm) filters.search = searchTerm
      if (startDate) filters.start_date = startDate
      if (endDate) filters.end_date = endDate

      const data = await auditLogAPI.getAll(10, offset, filters)
      if (data) {
        setLogs(data.data)
        setPagination({ total: data.total, currentPage: page, pageSize: 10 })
      }
    } catch (error) {
      toast.error('Error al cargar registros de actividad')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
        return 'bg-green-100 text-green-800'
      case 'update':
        return 'bg-blue-100 text-blue-800'
      case 'delete':
        return 'bg-red-100 text-red-800'
      case 'reassign':
        return 'bg-purple-100 text-purple-800'
      case 'status_change':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getActionLabel = (action: string) => {
    const actionMap: Record<string, string> = {
      'create': 'Crear',
      'update': 'Actualizar',
      'delete': 'Eliminar',
      'reassign': 'Reasignar',
      'status_change': 'Cambiar Estado',
    }
    return actionMap[action.toLowerCase()] || action
  }

  const getEntityLabel = (entity: string) => {
    const entityMap: Record<string, string> = {
      'Asset': 'Activo',
      'User': 'Usuario',
      'Location': 'Ubicación',
    }
    return entityMap[entity] || entity
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Registros de Actividad</h1>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            loadLogs(1)
          }}
          className="space-y-4"
        >
          {/* Búsqueda */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Buscar (Trace ID, Acción, Detalles)
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ingrese Trace ID o término de búsqueda..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Filtros en grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Entidad
              </label>
              <select
                value={filterEntity}
                onChange={(e) => setFilterEntity(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Todos</option>
                <option value="Asset">Activos</option>
                <option value="User">Usuarios</option>
                <option value="Location">Ubicaciones</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Acción
              </label>
              <select
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Todas</option>
                <option value="create">Crear</option>
                <option value="update">Actualizar</option>
                <option value="delete">Eliminar</option>
                <option value="reassign">Reasignar</option>
                <option value="status_change">Cambiar Estado</option>
              </select>
            </div>
          </div>

          {/* Filtros de fecha */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha de Inicio
              </label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha de Fin
              </label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors"
            >
              Buscar
            </button>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('')
                setStartDate('')
                setEndDate('')
                setFilterEntity('')
                setFilterAction('')
                loadLogs(1)
              }}
              className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors"
            >
              Limpiar Filtros
            </button>
          </div>
        </form>
      </div>

      {/* Tabla de registros */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-gray-500">Cargando registros...</div>
        ) : logs.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No hay registros de actividad para mostrar
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Fecha y Hora
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Trace ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Tipo de Entidad
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Acción
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Usuario
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Detalles
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedLogId(selectedLogId === log.id ? null : log.id)}>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {formatDate(log.timestamp)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 font-mono text-xs">
                      {log.trace_id}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{log.entity_type}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getActionColor(log.action)}`}>
                        {getActionLabel(log.action)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {getUserName(log.actor_user_id)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        {log.details || '-'}
                        <ChevronDown size={16} className={`transition-transform ${selectedLogId === log.id ? 'rotate-180' : ''}`} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación */}
        {!loading && logs.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="text-sm text-gray-600">
              Mostrando {(pagination.currentPage - 1) * pagination.pageSize + 1} a{' '}
              {Math.min(pagination.currentPage * pagination.pageSize, pagination.total)} de{' '}
              {pagination.total} registros
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => loadLogs(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              <div className="flex items-center gap-1">
                {Array.from(
                  { length: Math.ceil(pagination.total / pagination.pageSize) },
                  (_, i) => i + 1
                ).map((page) => (
                  <button
                    key={page}
                    onClick={() => loadLogs(page)}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      pagination.currentPage === page
                        ? 'bg-primary-500 text-white'
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button
                onClick={() => loadLogs(pagination.currentPage + 1)}
                disabled={pagination.currentPage >= Math.ceil(pagination.total / pagination.pageSize)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal detallado */}
      {selectedLogId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedLogId(null)}>
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {(() => {
              const selectedLog = logs.find(l => l.id === selectedLogId)
              if (!selectedLog) return null

              return (
                <div>
                  {/* Header */}
                  <div className="bg-primary-50 px-6 py-4 border-b border-primary-200">
                    <div className="flex items-center justify-between">
                      <h2 className="text-2xl font-bold text-primary-900">Detalles del Registro</h2>
                      <button
                        onClick={() => setSelectedLogId(null)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Contenido */}
                  <div className="p-6 space-y-6">
                    {/* Información general */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Trace ID</label>
                        <p className="text-gray-900 font-mono text-sm break-all">{selectedLog.trace_id}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">ID del Registro</label>
                        <p className="text-gray-900">{selectedLog.id}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Fecha y Hora</label>
                        <p className="text-gray-900">{formatDate(selectedLog.timestamp)}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Tipo de Entidad</label>
                        <p className="text-gray-900">{selectedLog.entity_type}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">ID de la Entidad</label>
                        <p className="text-gray-900">{selectedLog.entity_id}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Acción</label>
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getActionColor(selectedLog.action)}`}>
                          {getActionLabel(selectedLog.action)}
                        </span>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Usuario</label>
                        <p className="text-gray-900">{getUserName(selectedLog.actor_user_id)}</p>
                      </div>
                    </div>

                    {/* Detalles */}
                    {selectedLog.details && (
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Detalles</label>
                        <div className="bg-gray-50 p-4 rounded-md">
                          <p className="text-gray-900 whitespace-pre-wrap break-words">{selectedLog.details}</p>
                        </div>
                      </div>
                    )}

                    {/* Estado anterior */}
                    {selectedLog.before && Object.keys(selectedLog.before).length > 0 && (
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Estado Anterior</label>
                        <div className="bg-red-50 p-4 rounded-md border border-red-200 overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-red-200">
                                <th className="text-left py-2 px-3 font-semibold text-red-900">Campo</th>
                                <th className="text-left py-2 px-3 font-semibold text-red-900">Valor</th>
                              </tr>
                            </thead>
                            <tbody>
                              {Object.entries(selectedLog.before).map(([key, value]) => (
                                <tr key={key} className="border-b border-red-100 hover:bg-red-100">
                                  <td className="py-2 px-3 font-medium text-red-900">{key}</td>
                                  <td className="py-2 px-3 text-red-800">
                                    {formatCellValue(key, value)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Estado nuevo */}
                    {selectedLog.after && Object.keys(selectedLog.after).length > 0 && (
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Estado Nuevo</label>
                        <div className="bg-green-50 p-4 rounded-md border border-green-200 overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-green-200">
                                <th className="text-left py-2 px-3 font-semibold text-green-900">Campo</th>
                                <th className="text-left py-2 px-3 font-semibold text-green-900">Valor</th>
                              </tr>
                            </thead>
                            <tbody>
                              {Object.entries(selectedLog.after).map(([key, value]) => (
                                <tr key={key} className="border-b border-green-100 hover:bg-green-100">
                                  <td className="py-2 px-3 font-medium text-green-900">{key}</td>
                                  <td className="py-2 px-3 text-green-800">
                                    {formatCellValue(key, value)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Información para eliminaciones - mostrar lo que fue eliminado */}
                    {selectedLog.action.toLowerCase() === 'delete' &&
                      selectedLog.before &&
                      Object.keys(selectedLog.before).length > 0 && (
                      <div className="bg-orange-50 p-4 rounded-md border-2 border-orange-400">
                        <h4 className="font-semibold text-orange-900 mb-3">
                          ⚠️ Datos del {getEntityLabel(selectedLog.entity_type)} Eliminado
                        </h4>
                        <p className="text-sm text-orange-800 mb-3">
                          Se eliminó el {getEntityLabel(selectedLog.entity_type).toLowerCase()} con los siguientes datos:
                        </p>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-orange-300 bg-orange-100">
                                <th className="text-left py-2 px-3 font-semibold text-orange-900">Campo</th>
                                <th className="text-left py-2 px-3 font-semibold text-orange-900">Valor Eliminado</th>
                              </tr>
                            </thead>
                            <tbody>
                              {Object.entries(selectedLog.before).map(([key, value]) => (
                                <tr key={key} className="border-b border-orange-100 hover:bg-orange-100">
                                  <td className="py-2 px-3 font-medium text-orange-900">{key}</td>
                                  <td className="py-2 px-3 text-orange-800">
                                    {formatCellValue(key, value)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Información adicional si no hay cambios registrados */}
                    {(!selectedLog.before || Object.keys(selectedLog.before).length === 0) &&
                      (!selectedLog.after || Object.keys(selectedLog.after).length === 0) &&
                      !selectedLog.details && (
                        <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
                          <p className="text-sm text-yellow-800">No hay información detallada de cambios para este registro.</p>
                        </div>
                      )}
                  </div>

                  {/* Footer */}
                  <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end">
                    <button
                      onClick={() => setSelectedLogId(null)}
                      className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              )
            })()}
          </div>
        </div>
      )}
    </div>
  )
}
