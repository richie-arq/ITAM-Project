"""Add areas and RBAC models migration.

Revision ID: 004_add_areas_and_rbac
Revises: 1e5fb8862b0d
Create Date: 2025-12-05 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '004_add_areas_and_rbac'
down_revision = '1e5fb8862b0d'
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Apply the migration."""
    # Create areas table
    op.create_table(
        'areas',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(length=150), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('department', sa.String(length=100), nullable=True),
        sa.Column('manager_id', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('idx_area_name', 'areas', ['name'])
    op.create_index('idx_area_department', 'areas', ['department'])
    op.create_index('idx_area_name_department', 'areas', ['name', 'department'])
    op.create_index('idx_area_manager_id', 'areas', ['manager_id'])

    # Create roles table
    op.create_table(
        'roles',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(length=50), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('name')
    )
    op.create_index('idx_role_name', 'roles', ['name'])
    op.create_index('idx_role_is_active', 'roles', ['is_active'])

    # Create permissions table
    op.create_table(
        'permissions',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('resource', sa.String(length=50), nullable=False),
        sa.Column('action', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('name')
    )
    op.create_index('idx_permission_name', 'permissions', ['name'])
    op.create_index('idx_permission_resource', 'permissions', ['resource'])
    op.create_index('idx_permission_action', 'permissions', ['action'])
    op.create_index('idx_permission_resource_action', 'permissions', ['resource', 'action'])

    # Create role_permissions association table
    op.create_table(
        'role_permissions',
        sa.Column('role_id', sa.Integer(), nullable=False),
        sa.Column('permission_id', sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(['role_id'], ['roles.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['permission_id'], ['permissions.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('role_id', 'permission_id')
    )
    op.create_index('idx_role_permissions', 'role_permissions', ['role_id', 'permission_id'])

    # Create area_users association table
    op.create_table(
        'area_users',
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('area_id', sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['area_id'], ['areas.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('user_id', 'area_id')
    )
    op.create_index('idx_area_users', 'area_users', ['user_id', 'area_id'])

    # Add columns to users table
    op.add_column('users', sa.Column('role_id', sa.Integer(), nullable=True))
    op.create_index('ix_user_role_id', 'users', ['role_id'])
    op.create_foreign_key('fk_user_role_id', 'users', 'roles', ['role_id'], ['id'])

    # Add column to assets table
    op.add_column('assets', sa.Column('area_id', sa.Integer(), nullable=True))
    op.create_index('ix_asset_area', 'assets', ['area_id'])
    op.create_index('ix_asset_area_status', 'assets', ['area_id', 'status'])
    op.create_foreign_key('fk_asset_area_id', 'assets', 'areas', ['area_id'], ['id'])


def downgrade() -> None:
    """Revert the migration."""
    # Drop foreign keys and indexes from assets
    op.drop_constraint('fk_asset_area_id', 'assets', type_='foreignkey')
    op.drop_index('ix_asset_area_status', 'assets')
    op.drop_index('ix_asset_area', 'assets')
    op.drop_column('assets', 'area_id')

    # Drop foreign key and index from users
    op.drop_constraint('fk_user_role_id', 'users', type_='foreignkey')
    op.drop_index('ix_user_role_id', 'users')
    op.drop_column('users', 'role_id')

    # Drop association tables
    op.drop_index('idx_area_users', 'area_users')
    op.drop_table('area_users')

    op.drop_index('idx_role_permissions', 'role_permissions')
    op.drop_table('role_permissions')

    # Drop permission table
    op.drop_index('idx_permission_resource_action', 'permissions')
    op.drop_index('idx_permission_action', 'permissions')
    op.drop_index('idx_permission_resource', 'permissions')
    op.drop_index('idx_permission_name', 'permissions')
    op.drop_table('permissions')

    # Drop roles table
    op.drop_index('idx_role_is_active', 'roles')
    op.drop_index('idx_role_name', 'roles')
    op.drop_table('roles')

    # Drop areas table
    op.drop_index('idx_area_manager_id', 'areas')
    op.drop_index('idx_area_name_department', 'areas')
    op.drop_index('idx_area_department', 'areas')
    op.drop_index('idx_area_name', 'areas')
    op.drop_table('areas')
