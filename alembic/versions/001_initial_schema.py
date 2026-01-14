"""Initial schema creation

Revision ID: 001
Revises:
Create Date: 2024-01-01 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create locations table
    op.create_table(
        'locations',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('building', sa.String(100), nullable=False),
        sa.Column('floor', sa.String(50), nullable=False),
        sa.Column('area', sa.String(100), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_locations_building', 'locations', ['building'])
    op.create_index('ix_locations_area', 'locations', ['area'])

    # Create users table
    op.create_table(
        'users',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('first_name', sa.String(100), nullable=False),
        sa.Column('last_name', sa.String(100), nullable=False),
        sa.Column('email', sa.String(255), nullable=False),
        sa.Column('department', sa.String(100), nullable=False),
        sa.Column('cost_center', sa.String(50), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email')
    )
    op.create_index('ix_users_first_name', 'users', ['first_name'])
    op.create_index('ix_users_last_name', 'users', ['last_name'])
    op.create_index('ix_users_email', 'users', ['email'])
    op.create_index('ix_users_department', 'users', ['department'])
    op.create_index('ix_users_cost_center', 'users', ['cost_center'])
    op.create_index('ix_user_fullname', 'users', ['first_name', 'last_name'])

    # Create assets table
    op.create_table(
        'assets',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('internal_id', sa.String(100), nullable=False),
        sa.Column('asset_type', sa.String(50), nullable=False),
        sa.Column('brand', sa.String(100), nullable=False),
        sa.Column('model', sa.String(100), nullable=False),
        sa.Column('serial_number', sa.String(150), nullable=False),
        sa.Column('part_number', sa.String(150), nullable=True),
        sa.Column('purchase_date', sa.Date(), nullable=False),
        sa.Column('warranty_start', sa.Date(), nullable=False),
        sa.Column('warranty_end', sa.Date(), nullable=False),
        sa.Column('status', sa.String(50), nullable=False, server_default='en_inventario'),
        sa.Column('location_id', sa.Integer(), nullable=False),
        sa.Column('assigned_user_id', sa.Integer(), nullable=True),
        sa.Column('cost_center', sa.String(50), nullable=False),
        sa.Column('rfid_qr', sa.String(255), nullable=True),
        sa.Column('asset_tag', sa.String(50), nullable=False),
        sa.Column('vendor', sa.String(100), nullable=False),
        sa.Column('acquisition_cost', sa.Numeric(12, 2), nullable=False),
        sa.Column('owner', sa.String(100), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.CheckConstraint('warranty_end >= warranty_start'),
        sa.ForeignKeyConstraint(['assigned_user_id'], ['users.id']),
        sa.ForeignKeyConstraint(['location_id'], ['locations.id']),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('internal_id'),
        sa.UniqueConstraint('serial_number'),
        sa.UniqueConstraint('asset_tag')
    )
    op.create_index('ix_assets_internal_id', 'assets', ['internal_id'])
    op.create_index('ix_assets_asset_type', 'assets', ['asset_type'])
    op.create_index('ix_assets_brand', 'assets', ['brand'])
    op.create_index('ix_assets_serial_number', 'assets', ['serial_number'])
    op.create_index('ix_assets_purchase_date', 'assets', ['purchase_date'])
    op.create_index('ix_assets_status', 'assets', ['status'])
    op.create_index('ix_assets_location_id', 'assets', ['location_id'])
    op.create_index('ix_assets_assigned_user_id', 'assets', ['assigned_user_id'])
    op.create_index('ix_assets_cost_center', 'assets', ['cost_center'])
    op.create_index('ix_assets_rfid_qr', 'assets', ['rfid_qr'])
    op.create_index('ix_assets_asset_tag', 'assets', ['asset_tag'])
    op.create_index('ix_assets_vendor', 'assets', ['vendor'])
    op.create_index('ix_asset_location_status', 'assets', ['location_id', 'status'])
    op.create_index('ix_asset_assigned_user', 'assets', ['assigned_user_id'])

    # Create audit_logs table
    op.create_table(
        'audit_logs',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('actor_user_id', sa.Integer(), nullable=True),
        sa.Column('timestamp', sa.DateTime(), nullable=False),
        sa.Column('entity_type', sa.String(50), nullable=False),
        sa.Column('entity_id', sa.Integer(), nullable=False),
        sa.Column('action', sa.String(50), nullable=False),
        sa.Column('before', sa.JSON(), nullable=True),
        sa.Column('after', sa.JSON(), nullable=True),
        sa.Column('details', sa.Text(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_audit_logs_actor_user_id', 'audit_logs', ['actor_user_id'])
    op.create_index('ix_audit_logs_timestamp', 'audit_logs', ['timestamp'])
    op.create_index('ix_audit_logs_entity_type', 'audit_logs', ['entity_type'])
    op.create_index('ix_audit_logs_entity_id', 'audit_logs', ['entity_id'])
    op.create_index('ix_audit_logs_action', 'audit_logs', ['action'])
    op.create_index('ix_audit_entity', 'audit_logs', ['entity_type', 'entity_id'])
    op.create_index('ix_audit_timestamp_actor', 'audit_logs', ['timestamp', 'actor_user_id'])


def downgrade() -> None:
    # Drop audit_logs table
    op.drop_table('audit_logs')

    # Drop assets table
    op.drop_table('assets')

    # Drop users table
    op.drop_table('users')

    # Drop locations table
    op.drop_table('locations')
