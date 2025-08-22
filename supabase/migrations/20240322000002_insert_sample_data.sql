-- Insert sample fields
INSERT INTO public.fields (id, user_id, name, area_hectares, location_lat, location_lng, soil_type) VALUES
  ('11111111-1111-1111-1111-111111111111', (SELECT id FROM auth.users LIMIT 1), 'North Field A1', 25.50, 40.7128, -74.0060, 'Loamy'),
  ('22222222-2222-2222-2222-222222222222', (SELECT id FROM auth.users LIMIT 1), 'South Field B2', 18.75, 40.7589, -73.9851, 'Clay'),
  ('33333333-3333-3333-3333-333333333333', (SELECT id FROM auth.users LIMIT 1), 'East Field C3', 32.00, 40.7505, -73.9934, 'Sandy'),
  ('44444444-4444-4444-4444-444444444444', (SELECT id FROM auth.users LIMIT 1), 'West Field D4', 22.25, 40.7282, -74.0776, 'Silty')
ON CONFLICT (id) DO NOTHING;

-- Insert sample crops
INSERT INTO public.crops (id, user_id, field_id, crop_type, variety, planted_date, expected_harvest_date, health_status, yield_estimate) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', (SELECT id FROM auth.users LIMIT 1), '11111111-1111-1111-1111-111111111111', 'Wheat', 'Winter Wheat', '2024-03-15', '2024-07-20', 'Excellent', 4.2),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', (SELECT id FROM auth.users LIMIT 1), '22222222-2222-2222-2222-222222222222', 'Corn', 'Sweet Corn', '2024-04-02', '2024-08-15', 'Good', 3.8),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', (SELECT id FROM auth.users LIMIT 1), '33333333-3333-3333-3333-333333333333', 'Soybeans', 'Organic Soy', '2024-05-10', '2024-09-25', 'Good', 2.9),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', (SELECT id FROM auth.users LIMIT 1), '44444444-4444-4444-4444-444444444444', 'Rice', 'Basmati', '2024-04-20', '2024-09-05', 'Fair', 3.5)
ON CONFLICT (id) DO NOTHING;

-- Insert sample workers
INSERT INTO public.workers (id, user_id, name, email, phone, skills, availability_status, hourly_rate) VALUES
  ('w1111111-1111-1111-1111-111111111111', (SELECT id FROM auth.users LIMIT 1), 'Michael Chen', 'michael.chen@farm.com', '+1-555-0101', ARRAY['Irrigation', 'Fertilization', 'Equipment Operation'], 'Available', 18.50),
  ('w2222222-2222-2222-2222-222222222222', (SELECT id FROM auth.users LIMIT 1), 'Lisa Patel', 'lisa.patel@farm.com', '+1-555-0102', ARRAY['Pest Control', 'Harvesting', 'Quality Control'], 'Available', 17.25),
  ('w3333333-3333-3333-3333-333333333333', (SELECT id FROM auth.users LIMIT 1), 'Carlos Rodriguez', 'carlos.rodriguez@farm.com', '+1-555-0103', ARRAY['Planting', 'Soil Testing', 'Machinery Maintenance'], 'Busy', 19.00),
  ('w4444444-4444-4444-4444-444444444444', (SELECT id FROM auth.users LIMIT 1), 'Sarah Johnson', 'sarah.johnson@farm.com', '+1-555-0104', ARRAY['Field Management', 'Crop Monitoring', 'Data Analysis'], 'Available', 22.00)
ON CONFLICT (id) DO NOTHING;

-- Insert sample tasks
INSERT INTO public.tasks (id, user_id, field_id, worker_id, title, description, task_type, priority, status, due_date, estimated_hours) VALUES
  ('t1111111-1111-1111-1111-111111111111', (SELECT id FROM auth.users LIMIT 1), '11111111-1111-1111-1111-111111111111', 'w1111111-1111-1111-1111-111111111111', 'Apply Nitrogen Fertilizer', 'Apply nitrogen fertilizer to wheat field A1', 'Fertilization', 'High', 'Pending', CURRENT_DATE, 4.0),
  ('t2222222-2222-2222-2222-222222222222', (SELECT id FROM auth.users LIMIT 1), '22222222-2222-2222-2222-222222222222', 'w2222222-2222-2222-2222-222222222222', 'Irrigation System Check', 'Check and maintain irrigation system in field B2', 'Maintenance', 'Medium', 'In Progress', CURRENT_DATE, 3.0),
  ('t3333333-3333-3333-3333-333333333333', (SELECT id FROM auth.users LIMIT 1), '33333333-3333-3333-3333-333333333333', 'w1111111-1111-1111-1111-111111111111', 'Pest Control Treatment', 'Apply organic pesticide to soybean field C3', 'Pest Control', 'High', 'Pending', CURRENT_DATE + INTERVAL '1 day', 2.5),
  ('t4444444-4444-4444-4444-444444444444', (SELECT id FROM auth.users LIMIT 1), '44444444-4444-4444-4444-444444444444', 'w2222222-2222-2222-2222-222222222222', 'Soil Sampling', 'Collect soil samples from rice field D4 for analysis', 'Testing', 'Medium', 'Completed', CURRENT_DATE - INTERVAL '2 days', 1.5)
ON CONFLICT (id) DO NOTHING;

-- Insert sample inventory
INSERT INTO public.inventory (id, user_id, item_name, category, current_stock, unit, reorder_level, cost_per_unit, supplier, expiry_date, last_order_date) VALUES
  ('i1111111-1111-1111-1111-111111111111', (SELECT id FROM auth.users LIMIT 1), 'Nitrogen Fertilizer 20-10-10', 'Fertilizer', 250.00, 'kg', 100.00, 2.50, 'AgriSupply Co.', '2025-12-31', '2024-06-10'),
  ('i2222222-2222-2222-2222-222222222222', (SELECT id FROM auth.users LIMIT 1), 'Organic Pesticide X-200', 'Pesticide', 50.00, 'L', 20.00, 15.75, 'EcoFarm Solutions', '2025-08-15', '2024-06-25'),
  ('i3333333-3333-3333-3333-333333333333', (SELECT id FROM auth.users LIMIT 1), 'Premium Corn Seeds', 'Seeds', 15.00, 'kg', 10.00, 45.00, 'SeedMaster Inc.', '2025-03-01', '2024-05-15'),
  ('i4444444-4444-4444-4444-444444444444', (SELECT id FROM auth.users LIMIT 1), 'Irrigation Pipes PVC 4inch', 'Equipment', 5.00, 'units', 3.00, 125.00, 'FarmTech Equipment', NULL, '2024-04-20'),
  ('i5555555-5555-5555-5555-555555555555', (SELECT id FROM auth.users LIMIT 1), 'Organic Compost Premium', 'Fertilizer', 100.00, 'kg', 50.00, 3.25, 'Green Earth Organics', NULL, '2024-06-30')
ON CONFLICT (id) DO NOTHING;

-- Insert sample equipment
INSERT INTO public.equipment (id, user_id, name, type, model, purchase_date, status, last_maintenance_date, next_maintenance_date, usage_hours) VALUES
  ('e1111111-1111-1111-1111-111111111111', (SELECT id FROM auth.users LIMIT 1), 'John Deere Tractor', 'Tractor', 'JD-5075E', '2022-03-15', 'Available', '2024-06-01', '2024-09-01', 1250.5),
  ('e2222222-2222-2222-2222-222222222222', (SELECT id FROM auth.users LIMIT 1), 'Irrigation Pump System', 'Pump', 'AquaMax 3000', '2023-01-20', 'In Use', '2024-05-15', '2024-08-15', 890.25),
  ('e3333333-3333-3333-3333-333333333333', (SELECT id FROM auth.users LIMIT 1), 'Fertilizer Spreader', 'Spreader', 'SpreadMaster Pro', '2023-08-10', 'Available', '2024-04-20', '2024-07-20', 320.75),
  ('e4444444-4444-4444-4444-444444444444', (SELECT id FROM auth.users LIMIT 1), 'Harvester Combine', 'Harvester', 'HarvestKing 2000', '2021-09-05', 'Maintenance', '2024-06-10', '2024-07-10', 2150.0)
ON CONFLICT (id) DO NOTHING;

-- Insert sample vendors
INSERT INTO public.vendors (id, user_id, name, contact_person, email, phone, address, category, rating) VALUES
  ('v1111111-1111-1111-1111-111111111111', (SELECT id FROM auth.users LIMIT 1), 'AgriSupply Co.', 'John Smith', 'john@agrisupply.com', '+1-555-1001', '123 Farm Supply Rd, Agriculture City, AC 12345', 'Fertilizers', 4.5),
  ('v2222222-2222-2222-2222-222222222222', (SELECT id FROM auth.users LIMIT 1), 'EcoFarm Solutions', 'Maria Garcia', 'maria@ecofarm.com', '+1-555-1002', '456 Organic Way, Green Valley, GV 67890', 'Pesticides', 4.8),
  ('v3333333-3333-3333-3333-333333333333', (SELECT id FROM auth.users LIMIT 1), 'SeedMaster Inc.', 'David Lee', 'david@seedmaster.com', '+1-555-1003', '789 Seed Street, Crop Town, CT 54321', 'Seeds', 4.2),
  ('v4444444-4444-4444-4444-444444444444', (SELECT id FROM auth.users LIMIT 1), 'FarmTech Equipment', 'Lisa Brown', 'lisa@farmtech.com', '+1-555-1004', '321 Equipment Blvd, Tech City, TC 98765', 'Equipment', 4.6)
ON CONFLICT (id) DO NOTHING;

-- Insert sample crop health logs
INSERT INTO public.crop_health_logs (id, crop_id, user_id, health_score, notes, temperature, humidity, soil_moisture, ph_level, recorded_at) VALUES
  ('h1111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', (SELECT id FROM auth.users LIMIT 1), 92, 'Excellent growth, no signs of disease', 24.5, 65.2, 45.8, 6.8, NOW() - INTERVAL '1 day'),
  ('h2222222-2222-2222-2222-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', (SELECT id FROM auth.users LIMIT 1), 78, 'Good overall health, minor pest activity detected', 26.1, 58.7, 52.3, 6.5, NOW() - INTERVAL '1 day'),
  ('h3333333-3333-3333-3333-333333333333', 'cccccccc-cccc-cccc-cccc-cccccccccccc', (SELECT id FROM auth.users LIMIT 1), 85, 'Healthy growth, optimal soil conditions', 23.8, 62.4, 48.9, 7.1, NOW() - INTERVAL '1 day'),
  ('h4444444-4444-4444-4444-444444444444', 'dddddddd-dddd-dddd-dddd-dddddddddddd', (SELECT id FROM auth.users LIMIT 1), 65, 'Fair condition, requires attention to irrigation', 25.3, 71.2, 38.5, 6.2, NOW() - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

-- Insert sample weather data
INSERT INTO public.weather_data (id, user_id, field_id, temperature, humidity, rainfall, wind_speed, weather_condition, recorded_at) VALUES
  ('wd111111-1111-1111-1111-111111111111', (SELECT id FROM auth.users LIMIT 1), '11111111-1111-1111-1111-111111111111', 24.5, 65.2, 0.0, 8.5, 'Partly Cloudy', NOW() - INTERVAL '2 hours'),
  ('wd222222-2222-2222-2222-222222222222', (SELECT id FROM auth.users LIMIT 1), '22222222-2222-2222-2222-222222222222', 26.1, 58.7, 2.5, 12.3, 'Light Rain', NOW() - INTERVAL '2 hours'),
  ('wd333333-3333-3333-3333-333333333333', (SELECT id FROM auth.users LIMIT 1), '33333333-3333-3333-3333-333333333333', 23.8, 62.4, 0.0, 6.8, 'Clear', NOW() - INTERVAL '2 hours'),
  ('wd444444-4444-4444-4444-444444444444', (SELECT id FROM auth.users LIMIT 1), '44444444-4444-4444-4444-444444444444', 25.3, 71.2, 1.2, 9.7, 'Overcast', NOW() - INTERVAL '2 hours')
ON CONFLICT (id) DO NOTHING;
