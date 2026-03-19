from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from django.contrib.gis.geos import Point
from django.contrib.gis.measure import Distance
from django.contrib.gis.db.models.functions import Distance as DistanceField
from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiTypes

from .models import Bin
from .serializers import BinSerializer, BinGeoSerializer
from .filters import BinFilter

class BinViewSet(viewsets.ReadOnlyModelViewSet):
    """
    CRUD API for Bin model with filtering and search capabilities
    """
    queryset = Bin.objects.filter(deleted_at=None).prefetch_related('binwastetype_set__waste_type')
    serializer_class = BinSerializer
    permission_classes = [AllowAny]  # Public access
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = BinFilter
    search_fields = ['name', 'description', 'address_street_name', 'bin_type']
    ordering_fields = ['name', 'bin_type']
    ordering = ['id']

    def get_serializer_class(self):
        if self.action == 'geojson':
            return BinGeoSerializer
        return BinSerializer

    @extend_schema(parameters=[
        OpenApiParameter('page', OpenApiTypes.NUMBER, description='Page', required=False),
    ])
    @action(detail=False, methods=['get'])
    def geojson(self, request):
        """
        Return bins as GeoJSON for mapping applications
        """
        try:
            page = int(request.query_params.get('page', 1))
        except (TypeError, ValueError):
            return Response(
                {'error': 'Invalid page number. Provide page as a number.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        # If no pagination, serialize full queryset
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @extend_schema(parameters=[
        OpenApiParameter('lat', OpenApiTypes.NUMBER, description='Latitude', required=True),
        OpenApiParameter('long', OpenApiTypes.NUMBER, description='Longitude', required=True),
        OpenApiParameter('page', OpenApiTypes.NUMBER, description='Page', required=False),
        OpenApiParameter('distance_km', OpenApiTypes.NUMBER, description='Distance in km', required=False),
    ])
    @action(detail=False, methods=['get'])
    def nearby(self, request):
        """
        Find bins within a certain distance from given coordinates
        Query params: lat, long, distance_km (default: 1), page (default: 1)
        """
        try:
            lat = float(request.query_params.get('lat'))
            long = float(request.query_params.get('long'))
            distance_km = float(request.query_params.get('distance_km', 1))
            page = int(request.query_params.get('page', 1))
        except (TypeError, ValueError):
            return Response(
                {'error': 'Invalid coordinates. Provide lat and long as numbers.'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        user_location = Point(long, lat, srid=4326)
        queryset = self.get_queryset().filter(
            location__distance_lte=(user_location, Distance(km=distance_km))
        ).annotate(
            distance=DistanceField('location', user_location)
        ).order_by('distance')

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        # If no pagination, serialize full queryset
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
