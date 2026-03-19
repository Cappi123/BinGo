from django.db import models
from apps.users.models import User
import uuid
from backend.models import TimestampedModel, SoftDeleteModel
from django.core.validators import MinValueValidator

class History(TimestampedModel, SoftDeleteModel):
    class Action(models.TextChoices):
        RECYCLING = 'recycling', 'Recycling'
        MINIGAME = 'minigame', 'Minigame'
        EVENT = 'event', 'Event'
        BINGO = 'bingo', 'Bingo'
        RANK = 'rank', 'Rank'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='points_logs')
    points = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    action = models.CharField(max_length=50, choices=Action.choices)
    related_object_id = models.CharField(max_length=64, blank=True, null=True)  # ID for event/game/bingo/recycling_log
    description = models.TextField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user} - {self.points} points for {self.action} on {self.timestamp}"
