"""Area model for asset management by functional areas."""

from sqlalchemy import Column, Integer, String, Text, DateTime, Index
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base import Base


class Area(Base):
    """
    Functional areas within the organization.

    Areas are used to organize and track assets by department, function,
    or business unit. Each area can have multiple assets and users assigned.
    """
    __tablename__ = "areas"

    # Primary Key
    id = Column(Integer, primary_key=True, index=True)

    # Area Information
    name = Column(String(150), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)

    # Organization
    department = Column(String(100), nullable=True, index=True)
    manager_id = Column(Integer, nullable=True)  # User ID of area manager

    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    assets = relationship("Asset", back_populates="area", foreign_keys="Asset.area_id")
    users = relationship("User", back_populates="area")

    # Indexes
    __table_args__ = (
        Index('idx_area_name_department', 'name', 'department'),
        Index('idx_area_manager_id', 'manager_id'),
    )

    def __repr__(self):
        return f"<Area(id={self.id}, name='{self.name}', department='{self.department}')>"
