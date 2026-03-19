from rest_framework import permissions


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow admins to edit events.
    Regular users can only read.
    """

    def has_permission(self, request, view):
        # Read permissions are allowed to any authenticated user
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Write permissions are only allowed to admin users
        return request.user and request.user.is_staff


class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Custom permission to only allow owners of a registration or admins to view it.
    """

    def has_object_permission(self, request, view, obj):
        # Admin users can access any registration
        if request.user and request.user.is_staff:
            return True
        
        # Regular users can only access their own registrations
        return obj.user == request.user


class CanRegisterForEvent(permissions.BasePermission):
    """
    Permission to check if a user can register for an event
    """
    
    def has_object_permission(self, request, view, obj):
        # Must be authenticated
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Check if event is active
        if not obj.is_active:
            return False
            
        # Check if registration deadline has passed
        from django.utils import timezone
        if obj.registration_deadline and timezone.now() > obj.registration_deadline:
            return False
        
        # Check if event is full
        if obj.is_full:
            return False
        
        return True