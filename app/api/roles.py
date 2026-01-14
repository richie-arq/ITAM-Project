"""Role-based access control (RBAC) API endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.role import RoleCreate, RoleUpdate, RoleResponse, PermissionResponse
from app.schemas.common import PaginatedResponse
from app.repositories.role import RoleRepository, PermissionRepository
from app.utils.auth import verify_token

router = APIRouter(prefix="/api/roles", tags=["roles"])


@router.post("", response_model=RoleResponse, status_code=201)
async def create_role(
    role_data: RoleCreate,
    db: Session = Depends(get_db),
    current_user = Depends(verify_token)
):
    """Create a new role with permissions."""
    try:
        repo = RoleRepository(db)

        # Check if role already exists
        existing = repo.get_by_name(role_data.name)
        if existing:
            raise HTTPException(status_code=400, detail=f"Role '{role_data.name}' already exists")

        # Create role
        from app.models.role import Role
        role = Role(
            name=role_data.name,
            description=role_data.description,
            is_active=True
        )

        db.add(role)
        db.flush()

        # Add permissions if provided
        if role_data.permission_ids:
            repo.update_role_permissions(role.id, role_data.permission_ids)

        db.commit()
        db.refresh(role)
        return role

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("", response_model=PaginatedResponse[RoleResponse])
async def list_roles(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    current_user = Depends(verify_token)
):
    """List all active roles."""
    try:
        repo = RoleRepository(db)
        roles, total = repo.list_active(limit=limit, offset=offset)

        return {
            "data": roles,
            "total": total,
            "limit": limit,
            "offset": offset
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{role_id}", response_model=RoleResponse)
async def get_role(
    role_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(verify_token)
):
    """Get a specific role."""
    try:
        repo = RoleRepository(db)
        role = repo.get_with_permissions(role_id)

        if not role:
            raise HTTPException(status_code=404, detail="Role not found")

        return role
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{role_id}", response_model=RoleResponse)
async def update_role(
    role_id: int,
    role_data: RoleUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(verify_token)
):
    """Update a role."""
    try:
        repo = RoleRepository(db)
        role = repo.get(role_id)

        if not role:
            raise HTTPException(status_code=404, detail="Role not found")

        # Update fields
        if role_data.name:
            role.name = role_data.name
        if role_data.description is not None:
            role.description = role_data.description
        if role_data.is_active is not None:
            role.is_active = role_data.is_active

        # Update permissions if provided
        if role_data.permission_ids:
            repo.update_role_permissions(role_id, role_data.permission_ids)

        db.commit()
        db.refresh(role)
        return role

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{role_id}", status_code=204)
async def delete_role(
    role_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(verify_token)
):
    """Delete a role (soft delete by setting is_active=False)."""
    try:
        repo = RoleRepository(db)
        role = repo.get(role_id)

        if not role:
            raise HTTPException(status_code=404, detail="Role not found")

        role.is_active = False
        db.commit()
        return None

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


# Permission endpoints

@router.get("/permissions/all", response_model=PaginatedResponse[PermissionResponse])
async def list_permissions(
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    resource: str = Query(None),
    db: Session = Depends(get_db),
    current_user = Depends(verify_token)
):
    """List all available permissions."""
    try:
        repo = PermissionRepository(db)

        if resource:
            permissions = repo.list_by_resource(resource)
            return {
                "data": permissions,
                "total": len(permissions),
                "limit": limit,
                "offset": offset
            }

        permissions, total = repo.list_all_sorted(limit=limit, offset=offset)

        return {
            "data": permissions,
            "total": total,
            "limit": limit,
            "offset": offset
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
