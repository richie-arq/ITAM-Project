"""Pydantic schemas for Role and Permission models."""

from pydantic import BaseModel, Field
from typing import Optional, List


class PermissionResponse(BaseModel):
    """Schema for permission response."""
    id: int
    name: str
    description: Optional[str] = None
    resource: str
    action: str

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": 1,
                "name": "assets:create",
                "description": "Create new assets",
                "resource": "assets",
                "action": "create"
            }
        }


class RoleCreate(BaseModel):
    """Schema for creating a role."""
    name: str = Field(..., min_length=1, max_length=50, description="Role name")
    description: Optional[str] = Field(None, max_length=500, description="Role description")
    permission_ids: Optional[List[int]] = Field(None, description="List of permission IDs")

    class Config:
        json_schema_extra = {
            "example": {
                "name": "admin",
                "description": "Administrator role",
                "permission_ids": [1, 2, 3, 4, 5]
            }
        }


class RoleUpdate(BaseModel):
    """Schema for updating a role."""
    name: Optional[str] = Field(None, min_length=1, max_length=50)
    description: Optional[str] = Field(None, max_length=500)
    permission_ids: Optional[List[int]] = None
    is_active: Optional[bool] = None

    class Config:
        json_schema_extra = {
            "example": {
                "name": "manager",
                "description": "Manager role"
            }
        }


class RoleResponse(BaseModel):
    """Schema for role response."""
    id: int
    name: str
    description: Optional[str] = None
    is_active: bool
    permissions: List[PermissionResponse] = []

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": 1,
                "name": "admin",
                "description": "Administrator role",
                "is_active": True,
                "permissions": [
                    {
                        "id": 1,
                        "name": "assets:create",
                        "description": "Create new assets",
                        "resource": "assets",
                        "action": "create"
                    }
                ]
            }
        }
