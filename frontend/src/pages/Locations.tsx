import { useEffect, useState } from 'react'
import { locationsAPI, assetsAPI, usersAPI } from '../services/api'
import { Location, Asset, User } from '../types'
import { Table } from '../components/Table'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { Edit2, Trash2, Plus, Eye } from 'lucide-react'
import toast from 'react-hot-toast'

export const Locations = () => {
  const [locations, setLocations] = useState<Location[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [pagination, setPagination] = useState({ total: 0, currentPage: 1, pageSize: 20 })
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingLocation, setEditingLocation] = useState<Location | null>(null)
  const [formData, setFormData] = useState({
    building: '',
    floor: '',
    area: '',
    description: '',
  })
  const [showAssetsModal, setShowAssetsModal] = useState(false)
  const [selectedLocationAssets, setSelectedLocationAssets] = useState<Asset[]>([])
  const [selectedLocationName, setSelectedLocationName] = useState('')
  const [loadingAssets, setLoadingAssets] = useState(false)

  const loadLocations = async (page: number) => {
    setLoading(true)
    try {
      const offset = (page - 1) * pagination.pageSize
      const data = await locationsAPI.getAll(pagination.pageSize, offset)
      if (data) {
        setLocations(data.data)
        setPagination({ ...pagination, total: data.total, currentPage: page })
      }
    } catch (error) {
      toast.error('Error al cargar ubicaciones')
    } finally {
      setLoading(false)
    }
  }

  const loadUsers = async () => {
    try {
      const data = await usersAPI.getAll(100, 0)
      if (data) {
        setUsers(data.data)
      }
    } catch (error) {
      console.error('Error loading users:', error)
    }
  }

  const getUserName = (userId?: number): string => {
    if (!userId) return '-'
    const user = users.find(u => u.id === userId)
    return user ? `${user.first_name} ${user.last_name}` : `Usuario ${userId}`
  }


  useEffect(() => {
    loadUsers()
    loadLocations(1)
  }, [])

  const resetForm = () => {
    setFormData({ building: '', floor: '', area: '', description: '' })
  }

  const handleOpenModal = (location?: Location) => {
    if (location) {
      setEditingLocation(location)
      setFormData({
        building: location.building,
        floor: location.floor,
        area: location.area,
        description: location.description || '',
      })
    } else {
      setEditingLocation(null)
      resetForm()
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    resetForm()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (editingLocation) {
        await locationsAPI.update(editingLocation.id, formData)
        toast.success('Ubicación actualizada exitosamente')
      } else {
        await locationsAPI.create(formData)
        toast.success('Ubicación creada exitosamente')
      }
      handleCloseModal()
      loadLocations(1)
    } catch (error) {
      toast.error(editingLocation ? 'Error al actualizar ubicación' : 'Error al crear ubicación')
      console.error(error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Está seguro de que desea eliminar esta ubicación?')) {
      try {
        await locationsAPI.delete(id)
        toast.success('Ubicación eliminada exitosamente')
        loadLocations(pagination.currentPage)
      } catch (error) {
        toast.error('Error al eliminar ubicación')
      }
    }
  }

  const handleViewLocationAssets = async (location: Location) => {
    setLoadingAssets(true)
    try {
      const data = await assetsAPI.getAll(100, 0, { location_id: location.id })
      if (data) {
        setSelectedLocationAssets(data.data)
        setSelectedLocationName(`${location.building} - ${location.floor} - ${location.area}`)
        setShowAssetsModal(true)
      }
    } catch (error) {
      toast.error('Error al cargar activos')
    } finally {
      setLoadingAssets(false)
    }
  }

  const handleCloseAssetsModal = () => {
    setShowAssetsModal(false)
    setSelectedLocationAssets([])
    setSelectedLocationName('')
  }

  const columns = [
    { key: 'building', label: 'Edificio' },
    { key: 'floor', label: 'Piso' },
    { key: 'area', label: 'Área' },
    { key: 'description', label: 'Descripción' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Ubicaciones</h1>
        <Button variant="primary" onClick={() => handleOpenModal()}>
          <Plus size={20} />
          Nueva Ubicación
        </Button>
      </div>

      <Table
        columns={columns}
        data={locations.map(loc => ({
          building: loc.building,
          floor: loc.floor,
          area: loc.area,
          description: loc.description || '-',
        }))}
        actions={(row) => {
          const location = locations.find(l => l.building === row.building)
          return location ? (
            <div className="flex gap-2">
              <button onClick={() => handleViewLocationAssets(location)} className="p-2 hover:bg-gray-100 rounded" title="Ver activos">
                <Eye size={16} className="text-green-600" />
              </button>
              <button onClick={() => handleOpenModal(location)} className="p-2 hover:bg-gray-100 rounded">
                <Edit2 size={16} className="text-blue-600" />
              </button>
              <button
                onClick={() => handleDelete(location.id)}
                className="p-2 hover:bg-gray-100 rounded"
              >
                <Trash2 size={16} className="text-red-600" />
              </button>
            </div>
          ) : null
        }}
        total={pagination.total}
        currentPage={pagination.currentPage}
        pageSize={pagination.pageSize}
        onPageChange={loadLocations}
        loading={loading}
      />

      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingLocation ? 'Editar Ubicación' : 'Nueva Ubicación'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Edificio <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.building}
              onChange={(e) => setFormData({ ...formData, building: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Building A"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Piso <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.floor}
              onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Área <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="IT Department"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Descripción opcional..."
              rows={3}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={handleCloseModal} type="button" disabled={submitting}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Guardando...' : editingLocation ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Assets by Location - Full Screen */}
      {showAssetsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Activos - {selectedLocationName}</h2>
              <button
                onClick={handleCloseAssetsModal}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {loadingAssets ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">Cargando activos...</p>
                </div>
              ) : selectedLocationAssets.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">No hay activos asignados a esta ubicación</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">ID</th>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Tipo</th>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Marca</th>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Modelo</th>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Serie</th>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Estado</th>
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Usuario</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {selectedLocationAssets.map((asset) => (
                        <tr key={asset.id} className="hover:bg-gray-50">
                          <td className="py-3 px-6 text-sm font-medium text-gray-900">{asset.internal_id}</td>
                          <td className="py-3 px-6 text-sm text-gray-700 capitalize">{asset.asset_type}</td>
                          <td className="py-3 px-6 text-sm text-gray-700">{asset.brand}</td>
                          <td className="py-3 px-6 text-sm text-gray-700">{asset.model}</td>
                          <td className="py-3 px-6 text-sm text-gray-600 font-mono">{asset.serial_number}</td>
                          <td className="py-3 px-6 text-sm">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              asset.status === 'activo' ? 'bg-green-100 text-green-800' :
                              asset.status === 'en_reparacion' ? 'bg-yellow-100 text-yellow-800' :
                              asset.status === 'en_inventario' ? 'bg-blue-100 text-blue-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {asset.status === 'activo' ? 'Activo' :
                               asset.status === 'en_reparacion' ? 'En Reparación' :
                               asset.status === 'en_inventario' ? 'En Inventario' :
                               'Baja'}
                            </span>
                          </td>
                          <td className="py-3 px-6 text-sm text-gray-700">{getUserName(asset.assigned_user_id)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-4 flex justify-end">
              <button
                onClick={handleCloseAssetsModal}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors font-medium"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
