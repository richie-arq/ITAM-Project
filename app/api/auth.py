"""Authentication API routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.auth import LoginRequest, LoginResponse, RegisterRequest, RegisterResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=LoginResponse)
async def login(
    credentials: LoginRequest,
    db: Session = Depends(get_db)
) -> LoginResponse:
    """Login with email and password.

    Returns an access token and user information.
    """
    return AuthService.authenticate_user(db, credentials.email, credentials.password)


@router.post("/register", response_model=RegisterResponse)
async def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
) -> RegisterResponse:
    """Register a new user."""
    user = AuthService.create_user_with_password(
        db,
        email=data.email,
        password=data.password,
        first_name=data.first_name,
        last_name=data.last_name,
        department=data.department,
        area_id=data.area_id
    )

    return RegisterResponse(
        user=user,
        message="User registered successfully"
    )
