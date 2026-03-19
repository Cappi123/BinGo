from django.db import models
from apps.users.models import User
import uuid
from backend.models import TimestampedModel, SoftDeleteModel
from django.core.validators import MinValueValidator
from pytz import timezone

class BingoCard(TimestampedModel, SoftDeleteModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    grid_size = models.IntegerField(default=5)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'bingo_cards'
        ordering = ['-start_date']
        
    def __str__(self):
        return f"{self.title} ({self.start_date} - {self.end_date})"

class BingoSquare(TimestampedModel, SoftDeleteModel):
    class Category(models.TextChoices):
        RECYCLING = 'recycling', 'Recycling'
        MINIGAME = 'minigame', 'Minigame'
        RANK = 'rank', 'Rank'
        EVENT = 'event', 'Event'
        POINTS = 'points', 'Points'

    class RecyclingSubcategory(models.TextChoices):
        PLASTIC = 'plastic', 'Plastic'
        METAL = 'metal', 'Metal'
        PAPER = 'paper', 'Paper'
        EWASTE = 'ewaste', 'E-waste'

    class RankSubcategory(models.TextChoices):
        MONTH = 'month', 'Month'
        YEAR = 'year', 'Year'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    card = models.ForeignKey(BingoCard, on_delete=models.CASCADE)
    row = models.IntegerField()
    column = models.IntegerField()
    category = models.CharField(max_length=50, choices=Category.choices)
    subcategory = models.CharField(max_length=50, choices=RecyclingSubcategory.choices + RankSubcategory.choices, null=True, blank=True)
    target = models.IntegerField(null=True, blank=True)
    description = models.TextField()
    is_free_space = models.BooleanField(default=False)

    class Meta:
        db_table = 'bingo_squares'
        unique_together = ['card', 'row', 'column']  # Ensure unique grid positions

    def __str__(self):
        return f"{self.card.title} - ({self.row},{self.column}): {self.description}"


class UserBingoCard(TimestampedModel, SoftDeleteModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    card = models.ForeignKey(BingoCard, on_delete=models.CASCADE)
    enrolled_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    is_winner = models.BooleanField(default=False)
    total_progress = models.IntegerField(default=0)
    points_awarded = models.PositiveIntegerField(default=0)

    def get_completion_percentage(self):
        """Calculate completion percentage"""
        total_actions = self.card.get_total_actions()
        if total_actions == 0:
            return 0
        return (self.total_progress / total_actions) * 100

    def check_win_conditions(self):
        """Check if user has achieved any winning patterns"""
        # Get all completed actions for this user card
        completed_actions = self.completions.filter(is_completed=True).select_related('square')
        completed_positions = [(c.square.row, c.square.column) for c in completed_actions]
        grid_size = self.card.grid_size
        
        # Check horizontal lines
        for row in range(grid_size):
            if all((x, row) in completed_positions for x in range(grid_size)):
                return f"horizontal_{row}"
        
        # Check vertical lines  
        for col in range(grid_size):
            if all((col, y) in completed_positions for y in range(grid_size)):
                return f"vertical_{col}"
        
        # Check diagonal lines
        if all((i, i) in completed_positions for i in range(grid_size)):
            return "diagonal_main"
        
        if all((i, grid_size-1-i) in completed_positions for i in range(grid_size)):
            return "diagonal_anti"
        
        # Check full card
        if len(completed_positions) == grid_size * grid_size:
            return "full_card"
        
        return None
    
    class Meta:
        db_table = 'user_bingo_cards'
        unique_together = ['user', 'card']  # One enrollment per user per card
        
    def __str__(self):
        return f"User {self.user.user_id} - {self.card.title}"

class UserBingoSquare(TimestampedModel, SoftDeleteModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_card = models.ForeignKey(UserBingoCard, on_delete=models.CASCADE, related_name='completions')
    square = models.ForeignKey(BingoSquare, on_delete=models.CASCADE, related_name='user_completions')
    row = models.IntegerField()
    column = models.IntegerField()
    progress = models.IntegerField(default=0, validators=[MinValueValidator(0)])
    target = models.IntegerField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    is_completed = models.BooleanField(default=False)

    class Meta:
        db_table = 'user_bingo_square'
        unique_together = ['user_card', 'square']
    
    def save(self, *args, **kwargs):
        # Copy target from square if not set
        if not self.target:
            self.target = self.square.quantity
            
        # Auto-complete if progress reaches target
        gte_categories = [
            BingoSquare.Category.RECYCLING, 
            BingoSquare.Category.POINTS, 
            BingoSquare.Category.MINIGAME, 
            BingoSquare.Category.EVENT]
        if self.square.category in gte_categories:
            if self.progress >= self.target and not self.is_completed:
                self.is_completed = True
                self.completed_at = timezone.now()
        elif self.square.category == BingoSquare.Category.RANK:
            if self.progress <= self.target and not self.is_completed:
                self.is_completed = True
                self.completed_at = timezone.now()

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user_card} - {self.square.description} ({self.progress}/{self.square.target})"

class BingoEventLog(models.Model):
    """Audit trail for bingo-related events"""
    EVENT_TYPE_CHOICES = [
        ('enrolled', 'User Enrolled'),
        ('progress_updated', 'Progress Updated'),
        ('action_completed', 'Action Completed'),
        ('won', 'User Won'),
        ('card_created', 'Card Created'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.UUIDField(null=True, blank=True)
    card_id = models.UUIDField(null=True, blank=True)
    square_id = models.UUIDField(null=True, blank=True)
    event_type = models.CharField(max_length=20, choices=EVENT_TYPE_CHOICES)
    old_value = models.JSONField(default=dict, blank=True)
    new_value = models.JSONField(default=dict, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'bingo_event_logs'
        ordering = ['-timestamp']
        
    def __str__(self):
        return f"{self.event_type} - {self.timestamp}"

    
class Minigame(TimestampedModel, SoftDeleteModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    level = models.CharField(max_length=10, unique=True)
    description = models.TextField()
    default_points_reward = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'minigames'
        ordering = ['level']
        
    def __str__(self):
        return self.name
    
class MinigameSession(TimestampedModel, SoftDeleteModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='minigame_sessions')
    minigame = models.ForeignKey(Minigame, on_delete=models.CASCADE, related_name='sessions')
    score = models.IntegerField(validators=[MinValueValidator(0)])
    points_awarded = models.PositiveIntegerField(validators=[MinValueValidator(1)])

    class Meta:
        db_table = 'minigame_sessions'
        ordering = ['-created_at']
        
    def __str__(self):
        return f"{self.user} - {self.minigame.name} - {self.score} points"
