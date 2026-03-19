import django_filters
from .models import Bin, WasteType

class BinFilter(django_filters.FilterSet):
    name = django_filters.CharFilter(lookup_expr='icontains')
    bin_type = django_filters.CharFilter(lookup_expr='iexact')
    collection_method = django_filters.CharFilter(lookup_expr='iexact')
    brand = django_filters.CharFilter(lookup_expr='icontains')
    postal_code = django_filters.CharFilter(field_name='address_postal_code', lookup_expr='exact')
    street = django_filters.CharFilter(field_name='address_street_name', lookup_expr='icontains')
    
    # Filter by waste types
    waste_type = django_filters.ModelMultipleChoiceFilter(
        field_name='binwastetype__waste_type',
        queryset=WasteType.objects.all(),
        distinct=True
    )
    
    class Meta:
        model = Bin
        fields = [
            'name', 'bin_type', 'collection_method', 'brand', 
            'postal_code', 'street', 'waste_type'
        ]