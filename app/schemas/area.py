"""Pydantic schemas for Area model."""

from pydantic import BaseModel, Field
from typing import Optional


class AreaCreate(BaseModel):
    """Schema for creating an area."""
    name: str = Field(..., min_length=1, max_length=150, description="Area name")
    description: Optional[str] = Field(None, max_length=500, description="Area description")
    department: Optional[str] = Field(None, max_length=100, description="Department name")
    manager_id: Optional[int] = Field(None, description="ID of the area manager")

    class Config:
        json_schema_extra = {
            "example": {
                "name": "IT Department",
                "description": "Information Technology Department",
                "department": "IT",
                "manager_id": 1
            }
        }


class AreaUpdate(BaseModel):
    """Schema for updating an area."""
    name: Optional[str] = Field(None, min_length=1, max_length=150)
    description: Optional[str] = Field(None, max_length=500)
    department: Optional[str] = Field(None, max_length=100)
    manager_id: Optional[int] = None

    class Config:
        json_schema_extra = {
            "example": {
                "name": "IT Department Updated",
                "description": "Updated IT Department",
            }
        }


class AreaResponse(BaseModel):
    """Schema for area response."""
    id: int
    name: str
    description: Optional[str] = None
    department: Optional[str] = None
    manager_id: Optional[int] = None

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": 1,
                "name": "IT Department",
                "description": "Information Technology Department",
                "department": "IT",
                "manager_id": 1
            }
        }


class AreaDetailResponse(BaseModel):
    """Detailed area response with asset count."""
    id: int
    name: str
    description: Optional[str] = None
    department: Optional[str] = None
    manager_id: Optional[int] = None
    asset_count: int = 0

    class Config:
        from_attributes = True
