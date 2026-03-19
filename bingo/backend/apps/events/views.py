from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiTypes
from django.utils import timezone
from django.shortcuts import get_object_or_404

from .models import Event, EventRegistration
from .serializers import (
    EventSerializer, EventListSerializer,
    EventRegistrationSerializer, 
    EventRegistrationCreateSerializer
)
from .filters import EventFilter
from .permissions import IsAdminOrReadOnly


class EventViewSet(viewsets.ModelViewSet):
    """
    CRUD API for Event model with admin control and user read access
    Admins: Full CRUD
    Users: Read only
    """
    queryset = Event.objects.filter(deleted_at=None).prefetch_related('eventregistration_set__user')
    serializer_class = EventSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = EventFilter
    search_fields = ['name', 'description', 'location', 'event_type']
    ordering_fields = ['name', 'start_date', 'created_at']
    ordering = ['start_date']

    def get_serializer_class(self):
        if self.action == 'list':
            return EventListSerializer
        return EventSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    @extend_schema(
        methods=['post'],
        request=EventRegistrationCreateSerializer,
        responses={201: EventRegistrationSerializer}
    )
    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def register(self, request, pk=None):
        """
        Register the current user for an event
        """
        event = self.get_object()
        print(event)
        
        serializer = EventRegistrationCreateSerializer(
            data={'event': event.id, 'notes': request.data.get('notes', '')},
            context={'request': request}
        )
        
        if serializer.is_valid():
            registration = serializer.save()
            return Response(
                EventRegistrationSerializer(registration).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'], permission_classes=[permissions.IsAuthenticated])
    def unregister(self, request, pk=None):
        """
        Unregister the current user from an event
        """
        event = self.get_object()
        
        try:
            registration = EventRegistration.objects.get(
                event=event,
                user=request.user,
                is_active=True
            )
            registration.is_active = False
            registration.save()
            
            return Response({
                'message': f'Successfully unregistered from {event.name}'
            }, status=status.HTTP_200_OK)
            
        except EventRegistration.DoesNotExist:
            return Response(
                {'error': 'You are not registered for this event'},
                status=status.HTTP_404_NOT_FOUND
            )

    @extend_schema(
        parameters=[
            OpenApiParameter('upcoming', OpenApiTypes.BOOL, description='Filter upcoming events only'),
        ]
    )
    @action(detail=False, methods=['get'])
    def upcoming(self, request):
        """
        Get upcoming events (events that haven't ended yet)
        """
        now = timezone.now()
        upcoming_only = request.query_params.get('upcoming', 'true').lower() == 'true'
        
        queryset = self.filter_queryset(self.get_queryset())
        
        if upcoming_only:
            queryset = queryset.filter(
                start_date__gte=now
            ).filter(is_active=True)
        
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_registrations(self, request):
        """
        Get events the current user is registered for
        """
        user_registrations = EventRegistration.objects.filter(
            user=request.user,
            is_active=True,
            event__deleted_at=None
        ).select_related('event')
        
        events = [reg.event for reg in user_registrations]
        
        page = self.paginate_queryset(events)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(events, many=True)
        return Response(serializer.data)
