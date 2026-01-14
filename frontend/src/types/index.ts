// Asset Types
export enum AssetType {
  LAPTOP = 'laptop',
  DESKTOP = 'desktop',
  SERVIDOR = 'servidor',
  MONITOR = 'monitor',
  PRINTER = 'printer',
  TELEFONO = 'telefono',
  TABLET = 'tablet',
  ROUTER = 'router',
  SWITCH = 'switch',
  OTRO = 'otro',
}

export enum AssetStatus {
  ACTIVO = 'activo',
  EN_REPARACION = 'en_reparacion',
  EN_INVENTARIO = 'en_inventario',
  BAJA = 'baja',
}

export interface Asset {
  id: number
  internal_id: string
  asset_type: AssetType
  brand: string
  model: string
  serial_number: string
  acquisition_date?: string
  acquisition_cost: number
  status: AssetStatus
  location_id?: number
  assigned_user_id?: number
  warranty_expiration?: string
  warranty_start?: string
  warranty_end?: string
  description?: string
  asset_tag?: string
  part_number?: string
  rfid_qr?: string
  cost_center?: string
  vendor?: string
  owner?: string
  created_at: string
  updated_at: string
}

export interface Location {
  id: number
  building: string
  floor: string
  area: string
  description?: string
  created_at: string
  updated_at: string
}

export interface Area {
  id: number
  name: string
  description?: string
  department?: string
  manager_id?: number
  created_at: string
  updated_at: string
}

export interface Permission {
  id: number
  name: string
  description?: string
  resource: string
  action: string
}

export interface Role {
  id: number
  name: string
  description?: string
  is_active: boolean
  permissions: Permission[]
  created_at: string
  updated_at: string
}

export interface User {
  id: number
  first_name: string
  last_name: string
  email: string
  department: string
  area_id?: number
  created_at: string
  updated_at: string
}

export interface AuditLog {
  id: number
  trace_id: string
  actor_user_id?: number
  timestamp: string
  entity_type: string
  entity_id: number
  action: string
  before?: Record<string, any>
  after?: Record<string, any>
  details?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  limit: number
  offset: number
  pages: number
}

export interface HealthResponse {
  status: string
  app: string
  version: string
  environment: string
}
