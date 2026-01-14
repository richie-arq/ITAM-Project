import { useEffect, useState } from 'react'
import { areasAPI } from '../services/api'
import { Area } from '../types'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { Trash2, Plus } from 'lucide-react'
import toast from 'react-hot-toast'

export const Areas = () => {
  const [areas, setAreas] = useState<Area[]>([])
  const [pagination, setPagination] = useState({ total: 0, currentPage: 1, pageSize: 20 })
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editingArea, setEditingArea] = useState<Area | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    department: '',
  })

  const loadAreas = async (page: number) => {
    setLoading(true)
    try {
      const offset = (page - 1) * pagination.pageSize
      const data = await areasAPI.getAll(pagination.pageSize, offset)
      if (data) {
        setAreas(data.data)
        setPagination({ ...pagination, total: data.total, currentPage: page })
      }
    } catch (error) {
      toast.error('Error al cargar áreas')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAreas(1)
  }, [])

  const resetForm = () => {
    setFormData({ name: '', description: '', department: '' })
  }

  const handleOpenModal = (area?: Area) => {
    if (area) {
      setEditingArea(area)
      setFormData({
        name: area.name,
        description: area.description || '',
        department: area.department || '',
      })
    } else {
      setEditingArea(null)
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
      if (editingArea) {
        await areasAPI.update(editingArea.id, formData)
        toast.success('Área actualizada exitosamente')
      } else {
        await areasAPI.create(formData)
        toast.success('Área creada exitosamente')
      }
      handleCloseModal()
      loadAreas(pagination.currentPage)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al guardar el área')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('¿Estás seguro de que deseas eliminar esta área?')) {
      try {
        await areasAPI.delete(id)
        toast.success('Área eliminada exitosamente')
        loadAreas(pagination.currentPage)
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Error al eliminar el área')
      }
    }
  }


  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Gestión de Áreas</h1>
        <Button onClick={() => handleOpenModal()} variant="primary" className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Nueva Área
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Cargando áreas...</p>
        </div>
      ) : areas.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No hay áreas registradas</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-6 font-semibold text-gray-700">Nombre</th>
                <th className="text-left py-3 px-6 font-semibold text-gray-700">Departamento</th>
                <th className="text-left py-3 px-6 font-semibold text-gray-700">Descripción</th>
                <th className="text-left py-3 px-6 font-semibold text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {areas.map((area) => (
                <tr key={area.id} className="hover:bg-gray-50">
                  <td className="py-3 px-6 text-sm font-medium text-gray-900">{area.name}</td>
                  <td className="py-3 px-6 text-sm text-gray-700">{area.department || '-'}</td>
                  <td className="py-3 px-6 text-sm text-gray-700">{area.description || '-'}</td>
                  <td className="py-3 px-6 text-sm">
                    <button
                      onClick={() => handleDelete(area.id)}
                      className="text-red-600 hover:text-red-800"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.total > pagination.pageSize && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button
            onClick={() => loadAreas(pagination.currentPage - 1)}
            disabled={pagination.currentPage === 1}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 disabled:opacity-50"
          >
            Anterior
          </button>
          <span className="text-sm text-gray-600">
            Página {pagination.currentPage} de {Math.ceil(pagination.total / pagination.pageSize)}
          </span>
          <button
            onClick={() => loadAreas(pagination.currentPage + 1)}
            disabled={pagination.currentPage >= Math.ceil(pagination.total / pagination.pageSize)}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingArea ? 'Editar Área' : 'Nueva Área'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre del Área *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Ej: Departamento de IT"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Departamento
            </label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Ej: Tecnología"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              rows={3}
              placeholder="Descripción del área"
            />
          </div>

          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button
              onClick={handleCloseModal}
              variant="secondary"
              disabled={submitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={submitting}
            >
              {submitting ? 'Guardando...' : editingArea ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
