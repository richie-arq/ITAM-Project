"""Asset model."""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Date, DateTime, Numeric, ForeignKey, Index, Enum, CheckConstraint
from sqlalchemy.orm import relationship
import enum
import pytz

from app.db.base import Base

# Mexico City timezone
MEXICO_TZ = pytz.timezone('America/Mexico_City')

def get_mexico_time():
    """Get current time in Mexico City."""
    return datetime.now(MEXICO_TZ).replace(tzinfo=None)


class AssetType(str, enum.Enum):
    """Supported asset types."""
    DESKTOP = "desktop"
    LAPTOP = "laptop"
    SERVIDOR = "servidor"
    SWITCH = "switch"
    ROUTER = "router"
    FIREWALL = "firewall"
    AP = "ap"
    PRINTER = "printer"
    CELULAR = "celular"
    TABLET = "tablet"
    MONITOR = "monitor"
    PERIFERICO = "periferico"


class AssetStatus(str, enum.Enum):
    """Asset status values."""
    ACTIVO = "activo"
    EN_REPARACION = "en_reparacion"
    EN_INVENTARIO = "en_inventario"
    BAJA = "baja"


class Asset(Base):
    """Asset entity."""

    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    internal_id = Column(String(100), unique=True, nullable=False, index=True)
    asset_type = Column(Enum(AssetType, native_enum=False), nullable=False, index=True)
    brand = Column(String(100), nullable=False, index=True)
    model = Column(String(100), nullable=False)
    serial_number = Column(String(150), unique=True, nullable=False, index=True)
    part_number = Column(String(150), nullable=True)
    purchase_date = Column(Date, nullable=False, index=True)
    warranty_start = Column(Date, nullable=False)
    warranty_end = Column(Date, nullable=False)
    status = Column(Enum(AssetStatus, native_enum=False), nullable=False, default=AssetStatus.EN_INVENTARIO, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"), nullable=False, index=True)
    assigned_user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    area_id = Column(Integer, ForeignKey("areas.id"), nullable=True, index=True)
    cost_center = Column(String(50), nullable=False, index=True)
    rfid_qr = Column(String(255), nullable=True, index=True)
    asset_tag = Column(String(50), unique=True, nullable=False, index=True)
    vendor = Column(String(100), nullable=False, index=True)
    acquisition_cost = Column(Numeric(12, 2), nullable=False)
    owner = Column(String(100), nullable=False)
    created_at = Column(DateTime, default=get_mexico_time, nullable=False)
    updated_at = Column(DateTime, default=get_mexico_time, onupdate=get_mexico_time, nullable=False)

    # Relationships
    location = relationship("Location", back_populates="assets")
    assigned_user = relationship("User", back_populates="assigned_assets")
    area = relationship("Area", back_populates="assets")

    # Indexes for common queries
    __table_args__ = (
        Index("ix_asset_location_status", "location_id", "status"),
        Index("ix_asset_assigned_user", "assigned_user_id"),
        Index("ix_asset_purchase_date", "purchase_date"),
        Index("ix_asset_area", "area_id"),
        Index("ix_asset_area_status", "area_id", "status"),
        CheckConstraint("warranty_end >= warranty_start"),
    )

    def __repr__(self):
        return f"<Asset {self.id}: {self.internal_id} - {self.brand} {self.model}>"
