from django.db import models
from apps.users.models import User
import uuid
from backend.models import TimestampedModel, SoftDeleteModel

class Event(TimestampedModel, SoftDeleteModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    description = models.TextField()
    start_date = models.DateTimeField()
    end_date = models.DateTimeField(null=True, blank=True)
    points_awarded = models.PositiveIntegerField(default=0)
    location = models.CharField(max_length=255)
    location_url = models.URLField(blank=True)
    max_participants = models.PositiveIntegerField(null=True, blank=True)
    registration_deadline = models.DateTimeField(null=True, blank=True)
    event_type = models.CharField(max_length=50, default='recycling')
    is_active = models.BooleanField(default=True)
    organizer = models.CharField(max_length=100, blank=True)
    
    class Meta:
        ordering = ['start_date']

    def __str__(self):
        return self.name

    @property
    def current_registration_count(self):
        return self.eventregistration_set.filter(is_active=True).count()
    
    @property
    def attendance_count(self):
        return self.eventregistration_set.filter(attendance=True, is_active=True).count()

    @property
    def is_full(self):
        if self.max_participants:
            return self.current_registration_count >= self.max_participants
        return False

    @property
    def available_spots(self):
        if self.max_participants:
            return max(0, self.max_participants - self.current_registration_count)
        return None


class EventRegistration(TimestampedModel, SoftDeleteModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event = models.ForeignKey(Event, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    registration_date = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    attendance = models.BooleanField(default=False)
    notes = models.TextField(blank=True)
    
    class Meta:
        unique_together = ['event', 'user']
        ordering = ['registration_date']

    def __str__(self):
        return f"{self.user.email} - {self.event.name}"
