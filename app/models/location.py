"""Location model."""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
import pytz

from app.db.base import Base

# Mexico City timezone
MEXICO_TZ = pytz.timezone('America/Mexico_City')

def get_mexico_time():
    """Get current time in Mexico City."""
    return datetime.now(MEXICO_TZ).replace(tzinfo=None)


class Location(Base):
    """Location entity for storing asset locations."""

    __tablename__ = "locations"

    id = Column(Integer, primary_key=True, index=True)
    building = Column(String(100), nullable=False, index=True)
    floor = Column(String(50), nullable=False)
    area = Column(String(100), nullable=False, index=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=get_mexico_time, nullable=False)
    updated_at = Column(DateTime, default=get_mexico_time, onupdate=get_mexico_time, nullable=False)

    # Relationships
    assets = relationship("Asset", back_populates="location")

    def __repr__(self):
        return f"<Location {self.id}: {self.building} - {self.floor} - {self.area}>"
