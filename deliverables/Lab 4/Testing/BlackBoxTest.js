// Boundary Value Testing for nearby_bins_paged()
// This tests the edge cases and boundary conditions

import { createClient } from '../bingo/frontend/node_modules/@supabase/supabase-js/dist/main/index.js';

// Set these environment variables before running: SUPABASE_URL and SUPABASE_ANON_KEY
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testBoundary(testName, lat, lng, radius, pageSize, pageNumber, expectedBehavior) {
  console.log(`\n TEST: ${testName}`);
  console.log(`EXPECTED: ${expectedBehavior}`);
  console.log(`INPUT: lat=${lat}, lng=${lng}, radius=${radius}, pageSize=${pageSize}, pageNumber=${pageNumber}`);
  
  try {
    const { data, error } = await supabase.rpc('nearby_bins_paged', {
      in_lat: lat,
      in_long: lng,
      max_distance_m: radius,
      page_size: pageSize,
      page_number: pageNumber
    });

    if (error) {
      console.log(`ERROR: ${error.message}`);
    } else {
      console.log(`SUCCESS: Found ${data.length} bins`);
      if (data.length > 0) {
        console.log(`DISTANCE RANGE: ${data[0].dist_meters.toFixed(1)}m - ${data[data.length-1].dist_meters.toFixed(1)}m`);
      }
    }
  } catch (err) {
    console.log(`EXCEPTION: ${err.message}`);
  }
}

async function runBoundaryTests() {
  console.log('STRUCTURED BOUNDARY VALUE TESTING for nearby_bins_paged()');
  console.log('5 Parameters: in_lat, in_long, max_distance_m, page_size, page_number');
  console.log('='*80);

  // =================================================================
  // INVALID INPUT TESTS - Only 1 parameter invalid per test
  // =================================================================
  console.log('\nINVALID INPUT TESTS (1 invalid parameter per test)');
  console.log('-'*60);
  
  await testBoundary(
    'INVALID-1: Only latitude invalid (others valid)',
    1.15, 103.8198, 1000, 10, 0,  // lat just below Singapore's southern boundary (1.16°), others valid
    'Latitude just outside Singapore, 0 bins'
  );
  
  await testBoundary(
    'INVALID-2: Only longitude invalid (others valid)',
    1.3521, 103.59, 1000, 10, 0,  // lng just below Singapore's western boundary (103.60°), others valid
    'Longitude just outside Singapore, 0 bins'
  );
  
  await testBoundary(
    'INVALID-3: Only radius invalid (others valid)',
    1.3521, 103.8198, -100, 10, 0,  // radius < 0 (invalid), others valid
    'Only radius is invalid, 0 bins'
  );
  
  await testBoundary(
    'INVALID-4: Only page_size invalid (others valid)',
    1.3521, 103.8198, 1000, -5, 0,  // page_size < 0 (invalid), others valid
    'Only page_size is invalid, 0 bins'
  );
  
  await testBoundary(
    'INVALID-5: Only page_number invalid (others valid)',
    1.3521, 103.8198, 1000, 10, -2,  // page_number < 0 (invalid), others valid
    'Only page_number is invalid, 0 bins'
  );

  // =================================================================
  // VALID INPUT TESTS - Each parameter with boundary + middle values
  // =================================================================
  console.log('\nVALID INPUT TESTS (boundary + middle values for each parameter)');
  console.log('-'*60);

  // LATITUDE TESTS (Range: Singapore's boundaries)
  console.log('\nParameter 1: in_lat (Range: Singapore 1.16° to 1.47°)');
  await testBoundary(
    'VALID-LAT-1: Lower boundary (1.16°)',
    1.16, 103.8198, 5000, 10, 0,
    'Latitude at Singapore southern boundary'
  );
  
  await testBoundary(
    'VALID-LAT-2: Upper boundary (1.47°)',
    1.47, 103.8198, 5000, 10, 0,
    'Latitude at Singapore northern boundary'
  );
  
  await testBoundary(
    'VALID-LAT-3: Middle value (1.3521°)',
    1.3521, 103.8198, 5000, 10, 0,
    'Latitude at Singapore center (Marina Bay area)'
  );

  // LONGITUDE TESTS (Range: Singapore's boundaries)
  console.log('\nParameter 2: in_long (Range: Singapore 103.60° to 104.04°)');
  await testBoundary(
    'VALID-LNG-1: Lower boundary (103.60°)',
    1.3521, 103.60, 5000, 10, 0,
    'Longitude at Singapore western boundary'
  );
  
  await testBoundary(
    'VALID-LNG-2: Upper boundary (104.04°)',
    1.3521, 104.04, 5000, 10, 0,
    'Longitude at Singapore eastern boundary'
  );
  
  await testBoundary(
    'VALID-LNG-3: Middle value (103.8198°)',
    1.3521, 103.8198, 5000, 10, 0,
    'Longitude at Singapore center (Marina Bay area)'
  );

  // RADIUS TESTS (Range: > 0, practical max ~20M)
  console.log('\nParameter 3: max_distance_m (Range: > 0)');
  await testBoundary(
    'VALID-RAD-1: Lower boundary (1 meter)',
    1.3521, 103.8198, 1, 10, 0,
    'Radius at lower boundary (minimum practical distance)'
  );
  
  await testBoundary(
    'VALID-RAD-2: Upper boundary (20M meters)',
    1.3521, 103.8198, 20000000, 100, 0,
    'Radius at upper boundary (very large distance)'
  );
  
  await testBoundary(
    'VALID-RAD-3: Middle value (5000 meters)',
    1.3521, 103.8198, 5000, 10, 0,
    'Radius at middle value (typical search radius)'
  );

  // PAGE_SIZE TESTS (Range: > 0, practical max ~1000)
  console.log('\nParameter 4: page_size (Range: > 0)');
  await testBoundary(
    'VALID-SIZE-1: Lower boundary (1)',
    1.3521, 103.8198, 10000, 1, 0,
    'Page size at lower boundary (minimum results)'
  );
  
  await testBoundary(
    'VALID-SIZE-2: Upper boundary (1000)',
    1.3521, 103.8198, 50000, 1000, 0,
    'Page size at upper boundary (maximum practical results)'
  );
  
  await testBoundary(
    'VALID-SIZE-3: Middle value (50)',
    1.3521, 103.8198, 10000, 50, 0,
    'Page size at middle value (typical page size)'
  );

  // PAGE_NUMBER TESTS (Range: >= 0)
  console.log('\nParameter 5: page_number (Range: >= 0)');
  await testBoundary(
    'VALID-PAGE-1: Lower boundary (0)',
    1.3521, 103.8198, 5000, 10, 0,
    'Page number at lower boundary (first page)'
  );
  
  await testBoundary(
    'VALID-PAGE-2: High value (100)',
    1.3521, 103.8198, 50000, 10, 100,
    'Page number at high value (may return empty if beyond data)'
  );
  
  await testBoundary(
    'VALID-PAGE-3: Middle value (5)',
    1.3521, 103.8198, 10000, 10, 5,
    'Page number at middle value (typical pagination)'
  );

  console.log('\nSTRUCTURED BOUNDARY TESTING COMPLETE!');
  console.log('='*80);
  console.log('Test Summary:');
  console.log('Invalid Input Tests: 5 tests (1 invalid parameter each)');
  console.log('Valid Boundary Tests: 15 tests (3 per parameter)');
  console.log('Total Tests: 20 comprehensive boundary value tests');
}

// Run boundary tests
runBoundaryTests().catch(console.error);
