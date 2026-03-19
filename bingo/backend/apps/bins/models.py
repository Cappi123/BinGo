from django.contrib.gis.db import models
import uuid
from backend.models import TimestampedModel, SoftDeleteModel

class Bin(TimestampedModel, SoftDeleteModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    hyperlink = models.URLField(blank=True)
    brand = models.CharField(max_length=100, blank=True)
    bin_type = models.CharField(max_length=50)
    collection_method = models.CharField(max_length=50, blank=True)
    
    # Address fields
    address_block_house_number = models.CharField(max_length=50, blank=True)
    address_building_name = models.CharField(max_length=255, blank=True)
    address_street_name = models.CharField(max_length=255, blank=True)
    address_postal_code = models.CharField(max_length=20, blank=True)
    
    # Coordinate fields
    land_x_address_point = models.DecimalField(max_digits=25, decimal_places=20, null=True, blank=True)
    land_y_address_point = models.DecimalField(max_digits=25, decimal_places=20, null=True, blank=True)
    longitude = models.DecimalField(max_digits=25, decimal_places=20, null=True, blank=True)
    latitude = models.DecimalField(max_digits=25, decimal_places=20, null=True, blank=True)
    location = models.PointField(srid=4326)

    # Additional fields
    inc_crc = models.CharField(max_length=100, blank=True)
    fmel_upd_d = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return self.name

class WasteType(models.Model):
    name = models.CharField(max_length=100, unique=True)
    
    def __str__(self):
        return self.name

class BinWasteType(models.Model):
    bin = models.ForeignKey(Bin, on_delete=models.CASCADE)
    waste_type = models.ForeignKey(WasteType, on_delete=models.CASCADE)
    
    class Meta:
        unique_together = ['bin', 'waste_type'] 
