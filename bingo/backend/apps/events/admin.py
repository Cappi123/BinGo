from django.contrib import admin
from .models import Event, EventRegistration


class EventRegistrationInline(admin.TabularInline):
    model = EventRegistration
    extra = 0
    readonly_fields = ['registration_date', 'created_at']


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = [
        'name', 'start_date', 'event_type', 'location', 
        'current_registration_count', 'max_participants',
        'attendance_count', 'is_active', 'created_at'
    ]
    list_filter = ['event_type', 'is_active', 'start_date', 'created_at']
    search_fields = ['name', 'description', 'location', 'organizer']
    readonly_fields = [
        'id', 
        'current_registration_count', 'is_full', 
        'available_spots', 'attendance_count',
        'created_at', 'updated_at'
    ]
    inlines = [EventRegistrationInline]
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('id', 'name', 'description', 'event_type', 'organizer')
        }),
        ('Event Details', {
            'fields': ('start_date', 'end_date', 'location', 'max_participants', 'registration_deadline')
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
        ('Statistics', {
            'fields': ('current_registration_count', 'is_full', 'available_spots', 'attendance_count'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        })
    )
    
    date_hierarchy = 'start_date'
    ordering = ['start_date']


@admin.register(EventRegistration)
class EventRegistrationAdmin(admin.ModelAdmin):
    list_display = [
        'event', 'user__email', 'registration_date', 
        'attendance', 'created_at', 'is_active', 
    ]
    list_filter = ['is_active', 'registration_date', 'event__event_type']
    search_fields = [
        'event__name', 'user__user__id', 'user__email', 
    ]
    readonly_fields = ['id', 'registration_date', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Registration Details', {
            'fields': ('id', 'event', 'user', 'registration_date', 'attendance')
        }),
        ('Status & Notes', {
            'fields': ('is_active', 'notes')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        })
    )
    
    date_hierarchy = 'registration_date'
    ordering = ['-registration_date']
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('event', 'user')