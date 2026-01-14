"""Export utilities for CSV and XLSX formats."""

import csv
import io
from typing import List

from app.models.asset import Asset

try:
    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment
    HAS_OPENPYXL = True
except ImportError:
    HAS_OPENPYXL = False


def export_assets_csv(assets: List[Asset]) -> str:
    """Export assets to CSV format."""
    output = io.StringIO()
    fieldnames = [
        'id', 'internal_id', 'asset_type', 'brand', 'model',
        'serial_number', 'part_number', 'purchase_date', 'warranty_start',
        'warranty_end', 'status', 'location_id', 'assigned_user_id',
        'cost_center', 'rfid_qr', 'asset_tag', 'vendor', 'acquisition_cost',
        'owner', 'created_at', 'updated_at'
    ]

    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()

    for asset in assets:
        writer.writerow({
            'id': asset.id,
            'internal_id': asset.internal_id,
            'asset_type': asset.asset_type.value,
            'brand': asset.brand,
            'model': asset.model,
            'serial_number': asset.serial_number,
            'part_number': asset.part_number,
            'purchase_date': asset.purchase_date,
            'warranty_start': asset.warranty_start,
            'warranty_end': asset.warranty_end,
            'status': asset.status.value,
            'location_id': asset.location_id,
            'assigned_user_id': asset.assigned_user_id,
            'cost_center': asset.cost_center,
            'rfid_qr': asset.rfid_qr,
            'asset_tag': asset.asset_tag,
            'vendor': asset.vendor,
            'acquisition_cost': asset.acquisition_cost,
            'owner': asset.owner,
            'created_at': asset.created_at,
            'updated_at': asset.updated_at,
        })

    return output.getvalue()


def export_assets_xlsx(assets: List[Asset]) -> bytes:
    """Export assets to XLSX format."""
    if not HAS_OPENPYXL:
        raise ImportError("openpyxl is required for XLSX export. Install it with: pip install openpyxl")

    workbook = openpyxl.Workbook()
    worksheet = workbook.active
    worksheet.title = "Assets"

    # Headers
    headers = [
        'ID', 'Internal ID', 'Asset Type', 'Brand', 'Model',
        'Serial Number', 'Part Number', 'Purchase Date', 'Warranty Start',
        'Warranty End', 'Status', 'Location ID', 'Assigned User ID',
        'Cost Center', 'RFID/QR', 'Asset Tag', 'Vendor', 'Acquisition Cost',
        'Owner', 'Created At', 'Updated At'
    ]

    # Apply header formatting
    header_fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF")

    for col, header in enumerate(headers, start=1):
        cell = worksheet.cell(row=1, column=col)
        cell.value = header
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center")

    # Add data rows
    for row_idx, asset in enumerate(assets, start=2):
        worksheet.cell(row=row_idx, column=1).value = asset.id
        worksheet.cell(row=row_idx, column=2).value = asset.internal_id
        worksheet.cell(row=row_idx, column=3).value = asset.asset_type.value
        worksheet.cell(row=row_idx, column=4).value = asset.brand
        worksheet.cell(row=row_idx, column=5).value = asset.model
        worksheet.cell(row=row_idx, column=6).value = asset.serial_number
        worksheet.cell(row=row_idx, column=7).value = asset.part_number
        worksheet.cell(row=row_idx, column=8).value = asset.purchase_date
        worksheet.cell(row=row_idx, column=9).value = asset.warranty_start
        worksheet.cell(row=row_idx, column=10).value = asset.warranty_end
        worksheet.cell(row=row_idx, column=11).value = asset.status.value
        worksheet.cell(row=row_idx, column=12).value = asset.location_id
        worksheet.cell(row=row_idx, column=13).value = asset.assigned_user_id
        worksheet.cell(row=row_idx, column=14).value = asset.cost_center
        worksheet.cell(row=row_idx, column=15).value = asset.rfid_qr
        worksheet.cell(row=row_idx, column=16).value = asset.asset_tag
        worksheet.cell(row=row_idx, column=17).value = asset.vendor
        worksheet.cell(row=row_idx, column=18).value = float(asset.acquisition_cost)
        worksheet.cell(row=row_idx, column=19).value = asset.owner
        worksheet.cell(row=row_idx, column=20).value = asset.created_at
        worksheet.cell(row=row_idx, column=21).value = asset.updated_at

    # Auto-adjust column widths
    for col in worksheet.columns:
        max_length = 0
        column = col[0].column_letter
        for cell in col:
            if cell.value:
                max_length = max(max_length, len(str(cell.value)))
        adjusted_width = min(max_length + 2, 50)
        worksheet.column_dimensions[column].width = adjusted_width

    # Save to bytes
    output = io.BytesIO()
    workbook.save(output)
    output.seek(0)
    return output.getvalue()
