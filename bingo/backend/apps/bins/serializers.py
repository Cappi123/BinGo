from rest_framework import serializers
from rest_framework_gis.serializers import GeoFeatureModelSerializer
from .models import Bin
class BinSerializer(serializers.ModelSerializer):
    waste_types = serializers.SerializerMethodField()
    distance = serializers.SerializerMethodField(read_only=True)
    
    class Meta:
        model = Bin
        fields = [
            'id', 'name', 'description', 'hyperlink', 'brand', 
            'bin_type', 'collection_method',
            'address_block_house_number', 'address_building_name',
            'address_street_name', 'address_postal_code',
            'land_x_address_point', 'land_y_address_point',
            'longitude', 'latitude',
            'waste_types', 'distance',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_distance(self, obj):
        # The annotated distance is in m by default
        dist = getattr(obj, 'distance', None)
        return round(dist.km, 3) if dist else None

    def get_waste_types(self, obj):
        return [bw.waste_type.name for bw in obj.binwastetype_set.all()]

# GeoJSON serializer for location-based queries
class BinGeoSerializer(GeoFeatureModelSerializer):
    waste_types = serializers.SerializerMethodField()

    class Meta:
        model = Bin
        geo_field = 'location'
        fields = [
            'id', 'name', 'description', 'bin_type',
            'address_street_name', 'address_postal_code',
            'waste_types'
        ]
    
    def get_waste_types(self, obj):
        return [bw.waste_type.name for bw in obj.binwastetype_set.all()]
