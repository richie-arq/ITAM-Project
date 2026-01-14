"""User API endpoints."""

import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.user import UserCreate, UserUpdate, UserResponse, UserDetailResponse
from app.schemas.common import PaginatedResponse
from app.services.user_service import UserService
from app.utils.auth import verify_token

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/users", tags=["Users"])


@router.post("", response_model=UserResponse, status_code=201)
def create_user(
    user_in: UserCreate,
    db: Session = Depends(get_db),
    token_data: dict = Depends(verify_token)
):
    """Create a new user."""
    try:
        service = UserService(db)
        actor_user_id = int(token_data.get("sub"))
        user = service.create_user(user_in, actor_user_id=actor_user_id)
        return user
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating user: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/{user_id}", response_model=UserResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db)
):
    """Get user by ID."""
    service = UserService(db)
    user = service.get_user(user_id)
    if not user:
        raise HTTPException(status_code=404, detail=f"User {user_id} not found")
    return user


@router.get("", response_model=PaginatedResponse[UserResponse])
def list_users(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """List all users with pagination."""
    service = UserService(db)
    users, total = service.list_users(limit=limit, offset=offset)
    pages = (total + limit - 1) // limit
    return {
        "data": users,
        "total": total,
        "limit": limit,
        "offset": offset,
        "pages": pages
    }


@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    token_data: dict = Depends(verify_token)
):
    """Update a user."""
    try:
        service = UserService(db)
        actor_user_id = int(token_data.get("sub"))
        user = service.update_user(user_id, user_in, actor_user_id=actor_user_id)
        if not user:
            raise HTTPException(status_code=404, detail=f"User {user_id} not found")
        return user
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating user: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")


@router.delete("/{user_id}", status_code=204)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    token_data: dict = Depends(verify_token)
):
    """Delete a user."""
    try:
        service = UserService(db)
        actor_user_id = int(token_data.get("sub"))
        if not service.delete_user(user_id, actor_user_id=actor_user_id):
            raise HTTPException(status_code=404, detail=f"User {user_id} not found")
    except Exception as e:
        logger.error(f"Error deleting user: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
