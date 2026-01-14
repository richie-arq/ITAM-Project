"""Common schemas for pagination and responses."""

from typing import TypeVar, Generic, List
from pydantic import BaseModel, Field

T = TypeVar('T')


class PaginationParams(BaseModel):
    """Pagination parameters."""
    limit: int = Field(20, ge=1, le=100)
    offset: int = Field(0, ge=0)


class PaginatedResponse(BaseModel, Generic[T]):
    """Generic paginated response."""
    data: List[T]
    total: int
    limit: int
    offset: int
    pages: int

    @property
    def has_next(self) -> bool:
        """Check if there are more pages."""
        return (self.offset + self.limit) < self.total

    @property
    def current_page(self) -> int:
        """Get current page number (1-indexed)."""
        return (self.offset // self.limit) + 1


class ErrorResponse(BaseModel):
    """Standard error response."""
    error: str
    detail: str
    status_code: int
    timestamp: str = None


class SuccessResponse(BaseModel):
    """Standard success response."""
    success: bool = True
    message: str
    data: dict = None
