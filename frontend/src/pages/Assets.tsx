import { useEffect, useState } from 'react'
import { assetsAPI, usersAPI, locationsAPI } from '../services/api'
import { Asset, AssetStatus, AssetType, User, Location } from '../types'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { Edit2, Trash2, Plus, Search, Eye, X } from 'lucide-react'
import toast from 'react-hot-toast'

export const Assets = () => {
  const [assets, setAssets] = useState<Asset[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [pagination, setPagination] = useState({ total: 0, currentPage: 1, pageSize: 10 })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<AssetStatus | ''>('')
  const [showModal, setShowModal] = useState(false)
  const [showLocationModal, setShowLocationModal] = useState(false)
  const [showUserModal, setShowUserModal] = useState(false)
  const [showUserAssetsModal, setShowUserAssetsModal] = useState(false)
  const [showAssetDetailsModal, setShowAssetDetailsModal] = useState(false)
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)
  const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null)
  const [userAssets, setUserAssets] = useState<Asset[]>([])
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null)
  const [locationSearch, setLocationSearch] = useState('')
  const [userSearch, setUserSearch] = useState('')
  const [deleteConfirmData, setDeleteConfirmData] = useState({ assetName: '', reason: '' })
  const [formData, setFormData] = useState({
    internal_id: '',
    asset_type: '' as AssetType | '',
    brand: '',
    model: '',
    serial_number: '',
    purchase_date: '',
    warranty_start: '',
    warranty_end: '',
    acquisition_cost: '',
    cost_center: '',
    asset_tag: '',
    vendor: '',
    owner: '',
    part_number: '',
    rfid_qr: '',
  })

  // Cargar datos al montar
  useEffect(() => {
    loadAssets(1)
    loadUsersAndLocations()
  }, [])

  // Recargar activos cuando cambia el filtro de estado
  useEffect(() => {
    if (filterStatus !== '') {
      loadAssets(1)
    }
  }, [filterStatus])

  const loadAssets = async (page: number) => {
    setLoading(true)
    try {
      const offset = (page - 1) * 10

      let data

      // Si hay búsqueda, usar el endpoint de search específico
      if (searchQuery) {
        data = await assetsAPI.search(searchQuery, 10, offset)
      } else {
        // Si no hay búsqueda, usar el endpoint con filtros
        const filters: Record<string, any> = {}
        if (filterStatus) filters.status = filterStatus
        data = await assetsAPI.getAll(10, offset, filters)
      }

      if (data) {
        setAssets(data.data)
        setPagination({ total: data.total, currentPage: page, pageSize: 10 })
      }
    } catch (error) {
      toast.error('Error al cargar activos')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const loadUsersAndLocations = async () => {
    try {
      const [usersData, locationsData] = await Promise.all([
        usersAPI.getAll(100, 0),
        locationsAPI.getAll(100, 0),
      ])
      if (usersData && usersData.data) {
        setUsers(usersData.data)
      }
      if (locationsData && locationsData.data) {
        setLocations(locationsData.data)
      }
    } catch (error) {
      console.error('Error loading users and locations:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      internal_id: '',
      asset_type: '' as AssetType | '',
      brand: '',
      model: '',
      serial_number: '',
      purchase_date: '',
      warranty_start: '',
      warranty_end: '',
      acquisition_cost: '',
      cost_center: '',
      asset_tag: '',
      vendor: '',
      owner: '',
      part_number: '',
      rfid_qr: '',
    })
    setSelectedLocation(null)
    setSelectedUser(null)
  }

  const handleOpenModal = (asset?: Asset) => {
    resetForm()
    if (asset) {
      setEditingAsset(asset)
      setFormData({
        internal_id: asset.internal_id,
        asset_type: asset.asset_type,
        brand: asset.brand,
        model: asset.model,
        serial_number: asset.serial_number,
        purchase_date: (asset as any).purchase_date || '',
        warranty_start: (asset as any).warranty_start || '',
        warranty_end: (asset as any).warranty_end || '',
        acquisition_cost: asset.acquisition_cost.toString(),
        cost_center: (asset as any).cost_center || '',
        asset_tag: (asset as any).asset_tag || '',
        vendor: (asset as any).vendor || '',
        owner: (asset as any).owner || '',
        part_number: (asset as any).part_number || '',
        rfid_qr: (asset as any).rfid_qr || '',
      })
      setSelectedLocation(locations.find(l => l.id === asset.location_id) || null)
      setSelectedUser(users.find(u => u.id === asset.assigned_user_id) || null)
    } else {
      setEditingAsset(null)
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    resetForm()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Solo requerir ubicación y usuario si estamos creando un nuevo activo
    if (!editingAsset) {
      if (!selectedLocation) {
        toast.error('Por favor selecciona una ubicación')
        return
      }
      if (!selectedUser) {
        toast.error('Por favor selecciona un usuario')
        return
      }
    }

    setSubmitting(true)
    try {
      const payload: any = {
        internal_id: formData.internal_id,
        asset_type: (formData.asset_type as string).toLowerCase() as AssetType,
        brand: formData.brand,
        model: formData.model,
        serial_number: formData.serial_number,
        purchase_date: formData.purchase_date,
        warranty_start: formData.warranty_start,
        warranty_end: formData.warranty_end,
        acquisition_cost: parseFloat(formData.acquisition_cost),
        cost_center: formData.cost_center,
        asset_tag: formData.asset_tag,
        vendor: formData.vendor,
        owner: formData.owner,
        part_number: formData.part_number || undefined,
        rfid_qr: formData.rfid_qr || undefined,
      }

      // Solo incluir ubicación y usuario si fueron seleccionados (al editar son opcionales)
      if (selectedLocation) {
        payload.location_id = selectedLocation.id
      }
      if (selectedUser) {
        payload.assigned_user_id = selectedUser.id
      }

      if (editingAsset) {
        await assetsAPI.update(editingAsset.id, payload)
        toast.success('Activo actualizado exitosamente')
      } else {
        await assetsAPI.create(payload)
        toast.success('Activo creado exitosamente')
      }
      handleCloseModal()
      loadAssets(pagination.currentPage)
    } catch (error) {
      console.error(error)
      toast.error(editingAsset ? 'Error al actualizar activo' : 'Error al crear activo')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    loadAssets(1)
  }


  const handleDeleteClick = (asset: Asset) => {
    setAssetToDelete(asset)
    setDeleteConfirmData({ assetName: '', reason: '' })
    setShowDeleteConfirmModal(true)
  }

  const handleConfirmDelete = async () => {
    if (!assetToDelete) return
    if (deleteConfirmData.assetName !== assetToDelete.internal_id) {
      toast.error('El nombre del activo no coincide')
      return
    }
    if (!deleteConfirmData.reason.trim()) {
      toast.error('Debes ingresar un motivo de eliminación')
      return
    }
    try {
      setSubmitting(true)
      await assetsAPI.delete(assetToDelete.id, deleteConfirmData.reason)
      toast.success('Activo eliminado exitosamente')
      setShowDeleteConfirmModal(false)
      setAssetToDelete(null)
      loadAssets(pagination.currentPage)
    } catch (error) {
      toast.error('Error al eliminar activo')
      console.error(error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleViewAssetDetails = async (asset: Asset) => {
    try {
      // Cargar el asset completo desde la API para obtener todos los datos
      const fullAsset = await assetsAPI.getById(asset.id)
      if (fullAsset) {
        setSelectedAsset(fullAsset)
        setShowAssetDetailsModal(true)
      } else {
        toast.error('No se pudo cargar el activo')
      }
    } catch (error) {
      toast.error('Error al cargar los detalles del activo')
      console.error(error)
    }
  }

  const handleSaveQuickChanges = async () => {
    if (!selectedAsset) return
    try {
      setSubmitting(true)
      // Crear payload solo con los campos que pueden cambiar en la vista rápida
      const updatePayload = {
        status: selectedAsset.status,
        location_id: selectedAsset.location_id,
        assigned_user_id: selectedAsset.assigned_user_id,
      }
      await assetsAPI.update(selectedAsset.id, updatePayload)
      toast.success('Cambios guardados exitosamente')
      setShowAssetDetailsModal(false)
      loadAssets(pagination.currentPage)
    } catch (error) {
      toast.error('Error al guardar cambios')
      console.error(error)
    } finally {
      setSubmitting(false)
    }
  }

  const filteredLocations = locations.filter(
    l =>
      locationSearch === '' ||
      `${l.building} ${l.floor} ${l.area}`
        .toLowerCase()
        .includes(locationSearch.toLowerCase())
  )

  const filteredUsers = users.filter(
    u =>
      userSearch === '' ||
      `${u.first_name} ${u.last_name} ${u.email}`
        .toLowerCase()
        .includes(userSearch.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Activos</h1>
        <Button variant="primary" onClick={() => handleOpenModal()}>
          <Plus size={20} className="mr-2" />
          Nuevo Activo
        </Button>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white rounded-lg shadow p-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Buscar
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por ID, marca, modelo..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as AssetStatus | '')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Todos los estados</option>
                <option value={AssetStatus.ACTIVO}>Activo</option>
                <option value={AssetStatus.EN_REPARACION}>En Reparación</option>
                <option value={AssetStatus.EN_INVENTARIO}>En Inventario</option>
                <option value={AssetStatus.BAJA}>Baja</option>
              </select>
            </div>
          </div>
          <Button variant="secondary" type="submit" disabled={loading}>
            <Search size={20} className="mr-2" />
            Buscar
          </Button>
        </form>
      </div>

      {/* Tabla de activos */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-gray-500">Cargando activos...</div>
        ) : assets.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No hay activos para mostrar
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">ID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Marca</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Modelo</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Tipo</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Estado</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {assets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewAssetDetails(asset)}
                          className="text-primary-600 hover:text-primary-900"
                          title="Ver detalles"
                        >
                          <Eye size={18} />
                        </button>
                        <span className="text-gray-900">{asset.internal_id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{asset.brand}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{asset.model}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{asset.asset_type}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {asset.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm flex gap-3">
                      <button
                        onClick={() => handleOpenModal(asset)}
                        className="text-primary-600 hover:text-primary-900"
                        title="Editar"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(asset)}
                        className="text-red-600 hover:text-red-900"
                        title="Eliminar"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación */}
        {!loading && assets.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="text-sm text-gray-600">
              Mostrando {(pagination.currentPage - 1) * pagination.pageSize + 1} a{' '}
              {Math.min(pagination.currentPage * pagination.pageSize, pagination.total)} de{' '}
              {pagination.total} activos
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => loadAssets(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.ceil(pagination.total / pagination.pageSize) }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => loadAssets(page)}
                      className={`px-3 py-2 rounded-md text-sm font-medium ${
                        pagination.currentPage === page
                          ? 'bg-primary-500 text-white'
                          : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
              </div>
              <button
                onClick={() => loadAssets(pagination.currentPage + 1)}
                disabled={pagination.currentPage >= Math.ceil(pagination.total / pagination.pageSize)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal de crear/editar activo */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingAsset ? 'Editar Activo' : 'Nuevo Activo'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 max-h-96 overflow-y-auto pr-4">
          {/* Básico */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ID Interno <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.internal_id}
                onChange={(e) => setFormData({ ...formData, internal_id: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="AST-001"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo <span className="text-red-600">*</span>
              </label>
              <select
                required
                value={formData.asset_type}
                onChange={(e) => setFormData({ ...formData, asset_type: e.target.value as AssetType })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Seleccionar tipo...</option>
                <option value={AssetType.LAPTOP}>Laptop</option>
                <option value={AssetType.DESKTOP}>Desktop</option>
                <option value={AssetType.SERVIDOR}>Servidor</option>
                <option value={AssetType.MONITOR}>Monitor</option>
                <option value={AssetType.PRINTER}>Impresora</option>
                <option value={AssetType.TELEFONO}>Teléfono</option>
                <option value={AssetType.TABLET}>Tablet</option>
                <option value={AssetType.ROUTER}>Router</option>
                <option value={AssetType.SWITCH}>Switch</option>
              </select>
            </div>
          </div>

          {/* Marca y Modelo */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Marca <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Dell"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Modelo <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="XPS 13"
              />
            </div>
          </div>

          {/* Serial y Etiqueta */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Serie <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.serial_number}
                onChange={(e) => setFormData({ ...formData, serial_number: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="ABC123XYZ"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Etiqueta <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.asset_tag}
                onChange={(e) => setFormData({ ...formData, asset_tag: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="TAG-001"
              />
            </div>
          </div>

          {/* Fechas */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha Compra <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                required
                value={formData.purchase_date}
                onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Garantía Inicio <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                required
                value={formData.warranty_start}
                onChange={(e) => setFormData({ ...formData, warranty_start: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Garantía Fin <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                required
                value={formData.warranty_end}
                onChange={(e) => setFormData({ ...formData, warranty_end: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Costo y Centro de Costo */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Costo <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                required
                step="0.01"
                min="0"
                value={formData.acquisition_cost}
                onChange={(e) => setFormData({ ...formData, acquisition_cost: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="1500.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Centro Costo <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.cost_center}
                onChange={(e) => setFormData({ ...formData, cost_center: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="CC001"
              />
            </div>
          </div>

          {/* Proveedor y Propietario */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Proveedor <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.vendor}
                onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Distribuidor"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Propietario <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.owner}
                onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Nombre"
              />
            </div>
          </div>

          {/* Seleccionar Ubicación */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ubicación {!editingAsset && <span className="text-red-600">*</span>}
            </label>
            <button
              type="button"
              onClick={() => setShowLocationModal(true)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-left bg-white"
            >
              {selectedLocation
                ? `${selectedLocation.building} - ${selectedLocation.floor} - ${selectedLocation.area}`
                : editingAsset ? 'Sin cambios' : 'Seleccionar ubicación...'}
            </button>
          </div>

          {/* Seleccionar Usuario */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Usuario {!editingAsset && <span className="text-red-600">*</span>}
            </label>
            <button
              type="button"
              onClick={() => setShowUserModal(true)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-left bg-white"
            >
              {selectedUser
                ? `${selectedUser.first_name} ${selectedUser.last_name} (${selectedUser.email})`
                : editingAsset ? 'Sin cambios' : 'Seleccionar usuario...'}
            </button>
          </div>

          {/* Opcionales */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número Parte
              </label>
              <input
                type="text"
                value={formData.part_number}
                onChange={(e) => setFormData({ ...formData, part_number: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Opcional"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                RFID/QR
              </label>
              <input
                type="text"
                value={formData.rfid_qr}
                onChange={(e) => setFormData({ ...formData, rfid_qr: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Opcional"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button variant="secondary" onClick={handleCloseModal} type="button" disabled={submitting}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Guardando...' : editingAsset ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de seleccionar ubicación */}
      <Modal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        title="Seleccionar Ubicación"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Buscar ubicación..."
              value={locationSearch}
              onChange={(e) => setLocationSearch(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {filteredLocations.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No hay ubicaciones</p>
            ) : (
              filteredLocations.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => {
                    setSelectedLocation(loc)
                    setShowLocationModal(false)
                  }}
                  className="w-full p-3 text-left border border-gray-300 rounded-md hover:bg-primary-50 hover:border-primary-500 transition"
                >
                  <div className="font-medium">{loc.building}</div>
                  <div className="text-sm text-gray-600">
                    Piso {loc.floor} - {loc.area}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </Modal>

      {/* Modal de seleccionar usuario */}
      <Modal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        title="Seleccionar Usuario"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Buscar usuario..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {filteredUsers.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No hay usuarios</p>
            ) : (
              filteredUsers.map((user) => (
                <button
                  key={user.id}
                  onClick={() => {
                    setSelectedUser(user)
                    setShowUserModal(false)
                  }}
                  className="w-full p-3 text-left border border-gray-300 rounded-md hover:bg-primary-50 hover:border-primary-500 transition"
                >
                  <div className="font-medium">
                    {user.first_name} {user.last_name}
                  </div>
                  <div className="text-sm text-gray-600">{user.email}</div>
                  <div className="text-sm text-gray-500">{user.department}</div>
                </button>
              ))
            )}
          </div>
        </div>
      </Modal>

      {/* Modal de activos del usuario */}
      <Modal
        isOpen={showUserAssetsModal}
        onClose={() => {
          setShowUserAssetsModal(false)
          setSelectedUser(null)
          setUserAssets([])
        }}
        title={selectedUser ? `Activos de ${selectedUser.first_name} ${selectedUser.last_name}` : 'Activos'}
        size="lg"
      >
        <div className="space-y-4">
          {userAssets.length === 0 ? (
            <p className="text-center text-gray-500 py-4">
              Este usuario no tiene activos asignados
            </p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {userAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="p-3 border border-gray-300 rounded-md bg-gray-50"
                >
                  <div className="font-medium">{asset.internal_id}</div>
                  <div className="text-sm text-gray-600">
                    {asset.brand} {asset.model}
                  </div>
                  <div className="text-sm text-gray-500">
                    Tipo: {asset.asset_type} | Estado: {asset.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Modal de detalles del activo */}
      {showAssetDetailsModal && selectedAsset && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowAssetDetailsModal(false)}>
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="bg-primary-50 px-6 py-4 border-b border-primary-200 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-primary-900">Detalles del Activo</h2>
              <button
                onClick={() => setShowAssetDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            {/* Contenido */}
            <div className="p-6 space-y-6">
              {/* Información básica */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Información Básica</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ID Interno</label>
                    <p className="text-base text-gray-900">{selectedAsset.internal_id}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Activo</label>
                    <p className="text-base text-gray-900">{selectedAsset.asset_type}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Marca</label>
                    <p className="text-base text-gray-900">{selectedAsset.brand}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Modelo</label>
                    <p className="text-base text-gray-900">{selectedAsset.model}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Estado</label>
                    <select
                      value={selectedAsset.status || ''}
                      onChange={(e) => {
                        const newAsset = { ...selectedAsset, status: e.target.value as AssetStatus }
                        setSelectedAsset(newAsset)
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                    >
                      <option value="">Seleccionar estado</option>
                      <option value={AssetStatus.ACTIVO}>{AssetStatus.ACTIVO}</option>
                      <option value={AssetStatus.EN_REPARACION}>{AssetStatus.EN_REPARACION}</option>
                      <option value={AssetStatus.EN_INVENTARIO}>{AssetStatus.EN_INVENTARIO}</option>
                      <option value={AssetStatus.BAJA}>{AssetStatus.BAJA}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Número de Serie</label>
                    <p className="text-base text-gray-900">{selectedAsset.serial_number}</p>
                  </div>
                </div>
              </div>

              {/* Información de identificación */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Identificación</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Etiqueta de Activo</label>
                    <p className="text-base text-gray-900">{selectedAsset.asset_tag || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Parte Número</label>
                    <p className="text-base text-gray-900">{selectedAsset.part_number || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">RFID/QR</label>
                    <p className="text-base text-gray-900">{selectedAsset.rfid_qr || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Información financiera */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Información Financiera</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Costo de Adquisición</label>
                    <p className="text-base text-gray-900">${selectedAsset.acquisition_cost?.toFixed(2) || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Centro de Costo</label>
                    <p className="text-base text-gray-900">{selectedAsset.cost_center || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Proveedor</label>
                    <p className="text-base text-gray-900">{selectedAsset.vendor || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Propietario</label>
                    <p className="text-base text-gray-900">{selectedAsset.owner || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Información de ubicación y asignación - Editable */}
              <div className="bg-blue-50 p-4 rounded-md border border-blue-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Ubicación y Asignación</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ubicación</label>
                    <select
                      value={selectedAsset.location_id || ''}
                      onChange={(e) => {
                        const newAsset = { ...selectedAsset, location_id: parseInt(e.target.value) }
                        setSelectedAsset(newAsset)
                      }}
                      className="w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="">Seleccionar ubicación</option>
                      {locations.map(loc => (
                        <option key={loc.id} value={loc.id}>
                          {loc.building} - {loc.floor} - {loc.area}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Usuario Asignado</label>
                    <select
                      value={selectedAsset.assigned_user_id || ''}
                      onChange={(e) => {
                        const newAsset = { ...selectedAsset, assigned_user_id: e.target.value ? parseInt(e.target.value) : undefined }
                        setSelectedAsset(newAsset)
                      }}
                      className="w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="">Sin asignar</option>
                      {users.map(user => (
                        <option key={user.id} value={user.id}>
                          {user.first_name} {user.last_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Información de garantía */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Garantía</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Inicio de Garantía</label>
                    <p className="text-base text-gray-900">{selectedAsset.warranty_start || '-'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fin de Garantía</label>
                    <p className="text-base text-gray-900">{selectedAsset.warranty_end || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Fechas */}
              <div className="bg-gray-50 p-4 rounded-md">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Información de Auditoría</h3>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>
                    <label className="font-medium">Creado:</label> {new Date(selectedAsset.created_at).toLocaleString('es-ES')}
                  </div>
                  <div>
                    <label className="font-medium">Actualizado:</label> {new Date(selectedAsset.updated_at).toLocaleString('es-ES')}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex gap-3 justify-end">
              <button
                onClick={handleSaveQuickChanges}
                disabled={submitting}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {submitting ? 'Guardando...' : 'Guardar cambios'}
              </button>
              <button
                onClick={() => setShowAssetDetailsModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación de eliminación */}
      {showDeleteConfirmModal && assetToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowDeleteConfirmModal(false)}>
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="bg-red-50 px-6 py-4 border-b border-red-200 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-red-900">Confirmar Eliminación</h2>
              <button
                onClick={() => setShowDeleteConfirmModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            {/* Contenido */}
            <div className="p-6 space-y-4">
              <div className="bg-red-50 p-4 rounded-md border border-red-200">
                <p className="text-sm text-red-900">
                  <strong>Estás a punto de eliminar el activo:</strong>
                </p>
                <p className="text-lg font-semibold text-red-900 mt-2">{assetToDelete.internal_id}</p>
                <p className="text-sm text-red-800 mt-1">{assetToDelete.brand} {assetToDelete.model}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirmar ID del Activo
                </label>
                <p className="text-xs text-gray-600 mb-2">Escribe el ID del activo para confirmar la eliminación</p>
                <input
                  type="text"
                  value={deleteConfirmData.assetName}
                  onChange={(e) => setDeleteConfirmData({ ...deleteConfirmData, assetName: e.target.value })}
                  placeholder={assetToDelete.internal_id}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivo de Eliminación
                </label>
                <textarea
                  value={deleteConfirmData.reason}
                  onChange={(e) => setDeleteConfirmData({ ...deleteConfirmData, reason: e.target.value })}
                  placeholder="Ej: Activo dañado, fuera de servicio, retirado de inventario..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                  rows={3}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirmModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={submitting || !deleteConfirmData.assetName || !deleteConfirmData.reason}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Eliminando...' : 'Eliminar Activo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
