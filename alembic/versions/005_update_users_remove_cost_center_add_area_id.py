"""Update users table: remove cost_center, add area_id, drop area_users table.

Revision ID: 005_update_users
Revises: 004_add_areas_and_rbac
Create Date: 2025-12-09 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '005_update_users'
down_revision = '004_add_areas_and_rbac'
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Apply the migration."""
    # Drop the area_users association table if it exists
    op.execute('DROP TABLE IF EXISTS area_users CASCADE')

    # Drop cost_center column from users table
    op.drop_column('users', 'cost_center')

    # Add area_id column to users table
    op.add_column('users',
        sa.Column('area_id', sa.Integer(), nullable=True)
    )

    # Add foreign key constraint for area_id
    op.create_foreign_key(
        'fk_users_area_id',
        'users', 'areas',
        ['area_id'], ['id'],
        ondelete='SET NULL'
    )

    # Create index on area_id
    op.create_index('idx_users_area_id', 'users', ['area_id'])


def downgrade() -> None:
    """Revert the migration."""
    # Drop the index on area_id
    op.drop_index('idx_users_area_id', table_name='users')

    # Drop the foreign key constraint
    op.drop_constraint('fk_users_area_id', 'users', type_='foreignkey')

    # Drop area_id column from users table
    op.drop_column('users', 'area_id')

    # Re-add cost_center column
    op.add_column('users',
        sa.Column('cost_center', sa.String(length=50), nullable=False, server_default='')
    )

    # Recreate the area_users association table
    op.create_table(
        'area_users',
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('area_id', sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['area_id'], ['areas.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('user_id', 'area_id')
    )
    op.create_index('idx_area_users', 'area_users', ['user_id', 'area_id'])
