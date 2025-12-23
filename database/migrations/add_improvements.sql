-- Migration Script: Add Recommended Improvements to Existing Schema
-- Run this if you already have the database and want to add the improvements
-- Make sure to backup your database before running migrations!

USE skywing_db;

-- 1. Add payment_method to bookings table
ALTER TABLE bookings 
ADD COLUMN payment_method ENUM('account', 'cash') DEFAULT 'account' AFTER payment_status;

-- 2. Add flight_id to messages table (for linking messages to flights)
ALTER TABLE messages 
ADD COLUMN flight_id INT NULL AFTER receiver_id,
ADD FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE SET NULL,
ADD INDEX idx_flight (flight_id);

-- 3. Add updated_at timestamps to passengers and companies
ALTER TABLE passengers 
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE companies 
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- 4. Add performance indexes
ALTER TABLE flights ADD INDEX idx_departure_datetime (departure_date, departure_time);
ALTER TABLE bookings ADD INDEX idx_booking_date (booking_date);
ALTER TABLE messages ADD INDEX idx_unread_receiver (receiver_id, is_read);

-- Optional: Add per-city times to flight_itinerary (uncomment if needed)
-- ALTER TABLE flight_itinerary 
-- ADD COLUMN departure_date DATE,
-- ADD COLUMN departure_time TIME,
-- ADD COLUMN arrival_date DATE,
-- ADD COLUMN arrival_time TIME;

-- Verify changes
SELECT 'Migration completed successfully!' as status;









