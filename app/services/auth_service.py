"""Authentication service."""

from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User
from app.utils.auth import hash_password, verify_password, create_access_token


class AuthService:
    """Service for handling authentication operations."""

    @staticmethod
    def authenticate_user(db: Session, email: str, password: str) -> dict:
        """Authenticate a user by email and password.

        Args:
            db: Database session
            email: User email
            password: User password

        Returns:
            Dictionary with access_token and user info

        Raises:
            HTTPException: If credentials are invalid
        """
        user = db.query(User).filter(User.email == email).first()

        if not user or not verify_password(password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )

        access_token = create_access_token(data={"sub": str(user.id), "email": user.email})

        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "department": user.department,
                "area_id": user.area_id,
            }
        }

    @staticmethod
    def create_user_with_password(db: Session, email: str, password: str,
                                 first_name: str, last_name: str,
                                 department: str, area_id: int = None) -> User:
        """Create a new user with a password.

        Args:
            db: Database session
            email: User email
            password: User password
            first_name: User first name
            last_name: User last name
            department: User department
            area_id: User area ID

        Returns:
            Created User object

        Raises:
            HTTPException: If email already exists
        """
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )

        # Create new user
        user = User(
            email=email,
            password_hash=hash_password(password),
            first_name=first_name,
            last_name=last_name,
            department=department,
            area_id=area_id
        )

        db.add(user)
        db.commit()
        db.refresh(user)

        return user
