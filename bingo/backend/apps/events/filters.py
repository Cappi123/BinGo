import django_filters
from django.utils import timezone
from django.db.models import Q
from .models import Event, EventRegistration


class EventFilter(django_filters.FilterSet):
    name = django_filters.CharFilter(lookup_expr='icontains')
    event_type = django_filters.CharFilter(lookup_expr='iexact')
    location = django_filters.CharFilter(lookup_expr='icontains')
    organizer = django_filters.CharFilter(lookup_expr='icontains')
    postal_code = django_filters.CharFilter(field_name='address_postal_code', lookup_expr='exact')
    
    # Date filters
    start_date_after = django_filters.DateTimeFilter(field_name='start_date', lookup_expr='gte')
    start_date_before = django_filters.DateTimeFilter(field_name='start_date', lookup_expr='lte')
    registration_deadline_after = django_filters.DateTimeFilter(
        field_name='registration_deadline', lookup_expr='gte'
    )
    registration_deadline_before = django_filters.DateTimeFilter(
        field_name='registration_deadline', lookup_expr='lte'
    )
    
    # Boolean filters
    is_active = django_filters.BooleanFilter()
    has_spots_available = django_filters.BooleanFilter(method='filter_has_spots_available')
    is_upcoming = django_filters.BooleanFilter(method='filter_is_upcoming')
    registration_open = django_filters.BooleanFilter(method='filter_registration_open')
    
    # Capacity filters
    max_participants_min = django_filters.NumberFilter(
        field_name='max_participants', lookup_expr='gte'
    )
    max_participants_max = django_filters.NumberFilter(
        field_name='max_participants', lookup_expr='lte'
    )

    def filter_has_spots_available(self, queryset, name, value):
        """Filter events that have available spots"""
        if value is True:
            # Events with no max_participants limit OR events with available spots
            from django.db.models import F, Count, Q
            return queryset.annotate(
                registered_count=Count('eventregistration', filter=Q(eventregistration__is_active=True))
            ).filter(
                Q(max_participants__isnull=True) | 
                Q(registered_count__lt=F('max_participants'))
            )
        elif value is False:
            # Events that are full
            from django.db.models import F, Count, Q
            return queryset.annotate(
                registered_count=Count('eventregistration', filter=Q(eventregistration__is_active=True))
            ).filter(
                max_participants__isnull=False,
                registered_count__gte=F('max_participants')
            )
        return queryset

    def filter_is_upcoming(self, queryset, name, value):
        """Filter upcoming events"""
        now = timezone.now()
        if value is True:
            return queryset.filter(start_date__gte=now)
        elif value is False:
            return queryset.filter(start_date__lt=now)
        return queryset

    def filter_registration_open(self, queryset, name, value):
        """Filter events with open registration"""
        now = timezone.now()
        if value is True:
            queryset = queryset.filter(
                Q(registration_deadline__isnull=True) |
                Q(registration_deadline__gte=now),
                is_active=True
            )
            queryset = self.filter_has_spots_available(queryset, 'has_spots_available', True)
        elif value is False:
            queryset = queryset.filter(
                registration_deadline__lt=now,
            )
        return queryset

    class Meta:
        model = Event
        fields = [
            'name', 'event_type', 'location', 'organizer', 'postal_code',
            'start_date_after', 'start_date_before',
            'registration_deadline_after', 'registration_deadline_before',
            'is_active', 'has_spots_available', 'is_upcoming', 'registration_open',
            'max_participants_min', 'max_participants_max'
        ]


class EventRegistrationFilter(django_filters.FilterSet):
    event_name = django_filters.CharFilter(field_name='event__name', lookup_expr='icontains')
    user_email = django_filters.CharFilter(field_name='user__email', lookup_expr='icontains')
    user_username = django_filters.CharFilter(field_name='user__username', lookup_expr='icontains')
    
    # Date filters
    registration_date_after = django_filters.DateTimeFilter(
        field_name='registration_date', lookup_expr='gte'
    )
    registration_date_before = django_filters.DateTimeFilter(
        field_name='registration_date', lookup_expr='lte'
    )
    
    # Boolean filter
    is_active = django_filters.BooleanFilter()

    class Meta:
        model = EventRegistration
        fields = [
            'event', 'is_active',
            'event_name', 'user_email', 'user_username',
            'registration_date_after', 'registration_date_before'
        ]
