from rest_framework import serializers
from apps.users.models import User
from .models import Event, EventRegistration


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['user_id', 'username', 'email']
        read_only_fields = ['user_id', 'username', 'email']


class EventRegistrationSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = EventRegistration
        fields = [
            'id', 'event', 
            'user', 
            'registration_date', 
            'is_active', 'notes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'registration_date', 'created_at', 'updated_at']


class EventSerializer(serializers.ModelSerializer):
    current_registration_count = serializers.ReadOnlyField()
    is_full = serializers.ReadOnlyField()
    available_spots = serializers.ReadOnlyField()

    class Meta:
        model = Event
        fields = [
            'id', 'name', 'description', 'start_date', 'end_date',
            'location', 'max_participants', 'registration_deadline',
            'event_type', 'is_active', 'organizer',
            'current_registration_count', 'is_full', 'available_spots',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'created_at', 'updated_at', 
            'current_registration_count', 
            'is_full', 'available_spots', 
        ]

class EventListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for event lists"""
    current_registration_count = serializers.ReadOnlyField()
    is_full = serializers.ReadOnlyField()
    available_spots = serializers.ReadOnlyField()
    user_registered = serializers.SerializerMethodField()
    
    class Meta:
        model = Event
        fields = [
            'id', 'name', 'description', 'start_date', 'end_date',
            'location', 'max_participants', 'event_type', 'is_active',
            'current_registration_count', 'is_full', 'available_spots',
            'user_registered'
        ]

    def get_user_registered(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.eventregistration_set.filter(
                user=request.user, is_active=True
            ).exists()
        return False


class EventRegistrationCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating registrations"""
    
    class Meta:
        model = EventRegistration
        fields = ['event', 'notes']
        
    def validate_event(self, value):
        """Validate event registration constraints"""
        user = self.context['request'].user
        
        # Check if user is already registered
        if EventRegistration.objects.filter(
            event=value, user=user, is_active=True
        ).exists():
            raise serializers.ValidationError(
                "You are already registered for this event."
            )
        
        # Check if event is full
        if value.is_full:
            raise serializers.ValidationError(
                "This event is full. No more registrations accepted."
            )
        
        # Check registration deadline
        from django.utils import timezone
        if value.registration_deadline and timezone.now() > value.registration_deadline:
            raise serializers.ValidationError(
                "Registration deadline has passed."
            )
            
        # Check if event is active
        if not value.is_active:
            raise serializers.ValidationError(
                "This event is not accepting registrations."
            )
        
        return value

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)