"""Input validators and sanitizers."""

import re
from typing import Any


def sanitize_string(value: str) -> str:
    """Sanitize string input to prevent injection attacks."""
    if not isinstance(value, str):
        raise ValueError("Input must be a string")

    # Remove potential SQL injection characters
    # Allow alphanumeric, spaces, hyphens, underscores, dots, and common special chars
    sanitized = re.sub(r"[^a-zA-Z0-9\s\-._@()&áéíóúñüÁÉÍÓÚÑÜ]", "", value)
    return sanitized.strip()


def validate_email(email: str) -> bool:
    """Validate email format."""
    email_pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    return bool(re.match(email_pattern, email))


def validate_asset_tag(asset_tag: str) -> bool:
    """Validate asset tag format (numeric)."""
    return asset_tag.isdigit()


def validate_internal_id(internal_id: str) -> bool:
    """Validate internal ID format (alphanumeric with hyphens/underscores)."""
    id_pattern = r"^[a-zA-Z0-9\-_]{1,100}$"
    return bool(re.match(id_pattern, internal_id))


def validate_serial_number(serial_number: str) -> bool:
    """Validate serial number format."""
    # Allow alphanumeric and common separators
    sn_pattern = r"^[a-zA-Z0-9\-_]{1,150}$"
    return bool(re.match(sn_pattern, serial_number))


def truncate_string(value: str, max_length: int) -> str:
    """Truncate string to max length."""
    if len(value) > max_length:
        return value[:max_length]
    return value
