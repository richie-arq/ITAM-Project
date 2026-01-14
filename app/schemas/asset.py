"""Asset schemas."""

from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel, Field, field_validator

from app.models.asset import AssetType, AssetStatus


class AssetBase(BaseModel):
    """Base asset schema."""
    internal_id: str = Field(..., min_length=1, max_length=100)
    asset_type: AssetType
    brand: str = Field(..., min_length=1, max_length=100)
    model: str = Field(..., min_length=1, max_length=100)
    serial_number: str = Field(..., min_length=1, max_length=150)
    part_number: Optional[str] = Field(None, max_length=150)
    purchase_date: date
    warranty_start: date
    warranty_end: date
    status: AssetStatus = AssetStatus.EN_INVENTARIO
    location_id: int
    assigned_user_id: Optional[int] = None
    cost_center: str = Field(..., min_length=1, max_length=50)
    rfid_qr: Optional[str] = Field(None, max_length=255)
    asset_tag: str = Field(..., min_length=1, max_length=50)
    vendor: str = Field(..., min_length=1, max_length=100)
    acquisition_cost: float = Field(..., gt=0)
    owner: str = Field(..., min_length=1, max_length=100)

    @field_validator('warranty_end')
    @classmethod
    def warranty_end_after_start(cls, v, info):
        """Validate warranty_end is after warranty_start."""
        if 'warranty_start' in info.data and v < info.data['warranty_start']:
            raise ValueError('warranty_end must be after warranty_start')
        return v


class AssetCreate(AssetBase):
    """Asset creation schema."""
    pass


class AssetUpdate(BaseModel):
    """Asset update schema."""
    internal_id: Optional[str] = Field(None, min_length=1, max_length=100)
    asset_type: Optional[AssetType] = None
    brand: Optional[str] = Field(None, min_length=1, max_length=100)
    model: Optional[str] = Field(None, min_length=1, max_length=100)
    serial_number: Optional[str] = Field(None, min_length=1, max_length=150)
    part_number: Optional[str] = Field(None, max_length=150)
    purchase_date: Optional[date] = None
    warranty_start: Optional[date] = None
    warranty_end: Optional[date] = None
    status: Optional[AssetStatus] = None
    location_id: Optional[int] = None
    assigned_user_id: Optional[int] = None
    cost_center: Optional[str] = Field(None, min_length=1, max_length=50)
    rfid_qr: Optional[str] = Field(None, max_length=255)
    asset_tag: Optional[str] = Field(None, min_length=1, max_length=50)
    vendor: Optional[str] = Field(None, min_length=1, max_length=100)
    acquisition_cost: Optional[float] = Field(None, gt=0)
    owner: Optional[str] = Field(None, min_length=1, max_length=100)


class AssetResponse(AssetBase):
    """Asset response schema."""
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class AssetDetailResponse(AssetResponse):
    """Asset detail response with related entities info."""
    location_name: Optional[str] = None
    assigned_user_name: Optional[str] = None

    class Config:
        from_attributes = True


class AssetListResponse(BaseModel):
    """Asset list response schema."""
    id: int
    internal_id: str
    asset_type: AssetType
    brand: str
    model: str
    serial_number: str
    status: AssetStatus
    location_id: int
    assigned_user_id: Optional[int] = None
    asset_tag: str
    created_at: datetime

    class Config:
        from_attributes = True
