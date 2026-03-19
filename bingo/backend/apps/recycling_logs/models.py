from django.db import models
from apps.users.models import User
from apps.bins.models import Bin
import uuid
from backend.models import TimestampedModel, SoftDeleteModel
from apps.bins.models import WasteType
from django.core.validators import MinValueValidator

class RecyclingLog(TimestampedModel, SoftDeleteModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.DO_NOTHING, related_name='recycling_logs')
    bin = models.ForeignKey(Bin, on_delete=models.DO_NOTHING, related_name='recycling_logs')
    total_points = models.PositiveIntegerField(validators=[MinValueValidator(1)])

    class Meta:
        db_table = 'recycling_logs'
        ordering = ['-created_at']
        
    def __str__(self):
        return f"{self.user} - {self.total_points} points on {self.created_at}"

class RecyclingLogItem(TimestampedModel, SoftDeleteModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    recycling_log = models.ForeignKey(RecyclingLog, on_delete=models.DO_NOTHING, related_name='entries')
    waste_type = models.ForeignKey(WasteType, on_delete=models.DO_NOTHING, related_name='recycling_log_entries')
    quantity = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    points = models.PositiveIntegerField(validators=[MinValueValidator(1)])

    class Meta:
        db_table = 'recycling_entries'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.waste_type.name} x{self.quantity} on {self.created_at}"
