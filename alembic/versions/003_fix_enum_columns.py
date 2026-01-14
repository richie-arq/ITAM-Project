"""Fix enum columns to use VARCHAR instead of PostgreSQL ENUM types.

Revision ID: 003
Revises: 002
Create Date: 2025-11-26 22:30:00.000000

"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '003'
down_revision = '002'
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Convert ENUM columns to VARCHAR."""
    # Drop the ENUM types and convert columns to VARCHAR
    op.execute('ALTER TABLE assets ALTER COLUMN asset_type TYPE VARCHAR(50)')
    op.execute('ALTER TABLE assets ALTER COLUMN status TYPE VARCHAR(50)')
    # Drop the types if they exist
    op.execute('DROP TYPE IF EXISTS assettype CASCADE')
    op.execute('DROP TYPE IF EXISTS assetstatus CASCADE')


def downgrade() -> None:
    """Revert back to ENUM columns."""
    # This would require recreating the ENUM types and converting data
    # For safety, we'll just document that this is a one-way migration
    pass
