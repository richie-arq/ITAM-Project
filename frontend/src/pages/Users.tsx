import { useEffect, useState } from 'react'
import { usersAPI, assetsAPI, locationsAPI, areasAPI } from '../services/api'
import { User, Asset, Location, Area } from '../types'
import { Table } from '../components/Table'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { Edit2, Trash2, Plus, Eye } from 'lucide-react'
import toast from 'react-hot-toast'

export const Users = () => {
  const [users, setUsers] = useState<User[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [areas, setAreas] = useState<Area[]>([])
  const [pagination, setPagination] = useState({ total: 0, currentPage: 1, pageSize: 20 })
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    department: '',
    area_id: '',
  })
  const [showAssetsModal, setShowAssetsModal] = useState(false)
  const [selectedUserAssets, setSelectedUserAssets] = useState<Asset[]>([])
  const [selectedUserName, setSelectedUserName] = useState('')
  const [loadingAssets, setLoadingAssets] = useState(false)

  const loadUsers = async (page: number) => {
    setLoading(true)
    try {
      const offset = (page - 1) * pagination.pageSize
      const data = await usersAPI.getAll(pagination.pageSize, offset)
      if (data) {
        setUsers(data.data)
        setPagination({ ...pagination, total: data.total, currentPage: page })
      }
    } catch (error) {
      toast.error('Error al cargar usuarios')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLocations()
    loadAreas()
    loadUsers(1)
  }, [])

  const resetForm = () => {
    setFormData({
      first_name: '',
      last_name: '',
      email: '',
      department: '',
      area_id: '',
    })
  }

  const loadAreas = async () => {
    try {
      const data = await areasAPI.getAll(100, 0)
      if (data) {
        setAreas(data.data)
      }
    } catch (error) {
      console.error('Error loading areas:', error)
    }
  }

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user)
      setFormData({
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        department: user.department,
        area_id: user.area_id ? user.area_id.toString() : '',
      })
    } else {
      setEditingUser(null)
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
      const submitData = {
        ...formData,
        area_id: formData.area_id ? parseInt(formData.area_id) : undefined
      }
      if (editingUser) {
        await usersAPI.update(editingUser.id, submitData)
        toast.success('Usuario actualizado exitosamente')
      } else {
        await usersAPI.create(submitData)
        toast.success('Usuario creado exitosamente')
      }
      handleCloseModal()
      loadUsers(1)
    } catch (error) {
      toast.error(editingUser ? 'Error al actualizar usuario' : 'Error al crear usuario')
      console.error(error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Está seguro de que desea eliminar este usuario?')) {
      try {
        await usersAPI.delete(id)
        toast.success('Usuario eliminado exitosamente')
        loadUsers(pagination.currentPage)
      } catch (error) {
        toast.error('Error al eliminar usuario')
      }
    }
  }

  const loadLocations = async () => {
    try {
      const data = await locationsAPI.getAll(100, 0)
      if (data) {
        setLocations(data.data)
      }
    } catch (error) {
      console.error('Error loading locations:', error)
    }
  }

  const getLocationName = (locationId?: number): string => {
    if (!locationId) return '-'
    const location = locations.find(l => l.id === locationId)
    return location ? `${location.building} - ${location.floor} - ${location.area}` : `Ubicación ${locationId}`
  }

  const handleViewUserAssets = async (user: User) => {
    setLoadingAssets(true)
    try {
      const data = await assetsAPI.getAll(100, 0, { assigned_user_id: user.id })
      if (data) {
        setSelectedUserAssets(data.data)
        setSelectedUserName(`${user.first_name} ${user.last_name}`)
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
    setSelectedUserAssets([])
    setSelectedUserName('')
  }

  const getAreaName = (areaId?: number): string => {
    if (!areaId) return '-'
    const area = areas.find(a => a.id === areaId)
    return area ? area.name : `Área ${areaId}`
  }

  const columns = [
    { key: 'first_name', label: 'Nombre' },
    { key: 'last_name', label: 'Apellido' },
    { key: 'email', label: 'Email' },
    { key: 'department', label: 'Departamento' },
    { key: 'area_name', label: 'Área' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Usuarios</h1>
        <Button variant="primary" onClick={() => handleOpenModal()}>
          <Plus size={20} />
          Nuevo Usuario
        </Button>
      </div>

      <Table
        columns={columns}
        data={users.map(user => ({
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email,
          department: user.department,
          area_name: getAreaName(user.area_id),
        }))}
        actions={(row) => {
          const user = users.find(u => u.email === row.email)
          return user ? (
            <div className="flex gap-2">
              <button onClick={() => handleViewUserAssets(user)} className="p-2 hover:bg-gray-100 rounded" title="Ver activos">
                <Eye size={16} className="text-green-600" />
              </button>
              <button onClick={() => handleOpenModal(user)} className="p-2 hover:bg-gray-100 rounded">
                <Edit2 size={16} className="text-blue-600" />
              </button>
              <button
                onClick={() => handleDelete(user.id)}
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
        onPageChange={loadUsers}
        loading={loading}
      />

      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Juan"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Apellido <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Pérez"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-600">*</span>
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="juan@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Departamento <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="IT"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Área <span className="text-red-600">*</span>
            </label>
            <select
              required
              value={formData.area_id}
              onChange={(e) => setFormData({ ...formData, area_id: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Seleccionar Área</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id.toString()}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={handleCloseModal} type="button" disabled={submitting}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Guardando...' : editingUser ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Assets by User - Full Screen */}
      {showAssetsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Activos - {selectedUserName}</h2>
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
              ) : selectedUserAssets.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">No hay activos asignados a este usuario</p>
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
                        <th className="text-left py-3 px-6 font-semibold text-gray-700">Ubicación</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {selectedUserAssets.map((asset) => (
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
                          <td className="py-3 px-6 text-sm text-gray-700">{getLocationName(asset.location_id)}</td>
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
