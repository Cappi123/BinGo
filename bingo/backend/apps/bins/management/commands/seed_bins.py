import csv
import uuid
from django.core.management.base import BaseCommand
from django.contrib.gis.geos import Point
from apps.bins.models import Bin, WasteType, BinWasteType

# cd $(git rev-parse --show-toplevel)/bingo/backend && python manage.py seed_bins apps/bins/seed/data/merged_bins.csv
class Command(BaseCommand):
    help = 'Seed database with bin data from CSV'

    def add_arguments(self, parser):
        parser.add_argument('file', type=str)

    def handle(self, *args, **options):
        csv_path = options['file']
        with open(csv_path, newline='', encoding='utf-8') as csvfile:
            reader = csv.DictReader(csvfile)
            i = 0
            for row in reader:
                if i % 100 == 0:
                    self.stdout.write(f'Processing row {i}')
                    self.stdout.write(f"Processing bin: {row['NAME']}")
                bin_obj = Bin.objects.create(
                    name=row['NAME'],
                    description=row.get('DESCRIPTION', ''),
                    hyperlink=row.get('HYPERLINK', ''),
                    brand=row.get('BRAND', ''),
                    bin_type=row.get('BIN_TYPE', ''),
                    collection_method=row.get('COLLECTION_METHOD', ''),
                    address_block_house_number=row.get('ADDRESSBLOCKHOUSENUMBER', ''),
                    address_building_name=row.get('ADDRESSBUILDINGNAME', ''),
                    address_street_name=row.get('ADDRESSSTREETNAME', ''),
                    address_postal_code=row.get('ADDRESSPOSTALCODE', ''),
                    land_x_address_point=row.get('LANDXADDRESSPOINT') or None,
                    land_y_address_point=row.get('LANDYADDRESSPOINT') or None,
                    longitude=row.get('longitude') or None,
                    latitude=row.get('latitude') or None,
                    location=Point(float(row['longitude']), float(row['latitude']), srid=4326) if row['longitude'] and row['latitude'] else None,
                    inc_crc=row.get('INC_CRC', ''),
                    fmel_upd_d=row.get('FMEL_UPD_D', ''),
                )
                
                waste_types = [t.strip() for t in row['WASTE_TYPES'].split(';') if t.strip()]
                for wt_name in waste_types:
                    wt_obj, _ = WasteType.objects.get_or_create(name=wt_name)
                    BinWasteType.objects.get_or_create(bin=bin_obj, waste_type=wt_obj)
                i += 1
        self.stdout.write(self.style.SUCCESS('Bin data imported successfully'))
