# Database Schema Analysis

## ✅ What's Already Included

1. **Users Table** - ✅ Complete
   - email, password, name, tel, user_type, account_balance
   - Proper indexes and timestamps

2. **Passengers Table** - ✅ Complete
   - photo, passport_img
   - Foreign key to users

3. **Companies Table** - ✅ Complete
   - bio, address, location, username, logo
   - Foreign key to users

4. **Flights Table** - ✅ Mostly Complete
   - flight_name, flight_code, fees, max_passengers
   - registered_passengers, pending_passengers
   - departure_date, departure_time, arrival_date, arrival_time
   - status (active, completed, cancelled)

5. **Flight Itinerary Table** - ✅ Complete
   - city, stop_order
   - Properly linked to flights

6. **Bookings Table** - ✅ Mostly Complete
   - booking_status, payment_status, amount_paid
   - Proper foreign keys

7. **Messages Table** - ✅ Complete
   - sender_id, receiver_id, subject, message
   - is_read flag

8. **Sessions Table** - ✅ Complete
   - session_token, expires_at

---

## ⚠️ Potential Missing Items

### 1. **Payment Method Field** (Recommended)
**Issue:** Requirements mention "pay type 'from account $' OR Cash" but bookings table doesn't track payment method.

**Current State:** API only handles account balance payments.

**Recommendation:** Add `payment_method` field to bookings table:
```sql
ALTER TABLE bookings 
ADD COLUMN payment_method ENUM('account', 'cash') DEFAULT 'account';
```

**Impact:** Low - Current implementation works, but won't support cash payments in future.

---

### 2. **Flight Times Per City** (Optional Enhancement)
**Issue:** Requirements mention "time (start day & hour – end day & hour)[] Per city if applicable"

**Current State:** Schema has single departure/arrival time per flight (not per city).

**Recommendation:** If you need per-city times, add to `flight_itinerary` table:
```sql
ALTER TABLE flight_itinerary 
ADD COLUMN departure_date DATE,
ADD COLUMN departure_time TIME,
ADD COLUMN arrival_date DATE,
ADD COLUMN arrival_time TIME;
```

**Impact:** Medium - Only needed if flights have different times at each stop.

---

### 3. **Message-Flight Relationship** (Recommended)
**Issue:** Messages table doesn't link to specific flights.

**Current State:** Messages are general, not flight-specific.

**Recommendation:** Add optional `flight_id` to messages:
```sql
ALTER TABLE messages 
ADD COLUMN flight_id INT NULL,
ADD FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE SET NULL,
ADD INDEX idx_flight (flight_id);
```

**Impact:** Medium - Useful for linking messages to specific flight bookings.

---

### 4. **Missing Updated Timestamps** (Minor)
**Issue:** `passengers` and `companies` tables don't have `updated_at` timestamps.

**Recommendation:** Add for consistency:
```sql
ALTER TABLE passengers 
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE companies 
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
```

**Impact:** Low - Nice to have for audit trails.

---

### 5. **Missing Indexes** (Performance)
**Issue:** Some frequently queried fields lack indexes.

**Recommendations:**
```sql
-- For searching flights by date range
ALTER TABLE flights ADD INDEX idx_departure_datetime (departure_date, departure_time);

-- For filtering bookings by date
ALTER TABLE bookings ADD INDEX idx_booking_date (booking_date);

-- For unread messages
ALTER TABLE messages ADD INDEX idx_unread_receiver (receiver_id, is_read);
```

**Impact:** Medium - Improves query performance on large datasets.

---

## 🔧 Recommended Schema Updates

Here's a complete SQL script with all recommended improvements:

```sql
-- Add payment method to bookings
ALTER TABLE bookings 
ADD COLUMN payment_method ENUM('account', 'cash') DEFAULT 'account' AFTER payment_status;

-- Add flight_id to messages (optional, for linking messages to flights)
ALTER TABLE messages 
ADD COLUMN flight_id INT NULL AFTER receiver_id,
ADD FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE SET NULL,
ADD INDEX idx_flight (flight_id);

-- Add updated_at timestamps
ALTER TABLE passengers 
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE companies 
ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Add performance indexes
ALTER TABLE flights ADD INDEX idx_departure_datetime (departure_date, departure_time);
ALTER TABLE bookings ADD INDEX idx_booking_date (booking_date);
ALTER TABLE messages ADD INDEX idx_unread_receiver (receiver_id, is_read);

-- Optional: Add per-city times (if needed)
-- ALTER TABLE flight_itinerary 
-- ADD COLUMN departure_date DATE,
-- ADD COLUMN departure_time TIME,
-- ADD COLUMN arrival_date DATE,
-- ADD COLUMN arrival_time TIME;
```

---

## 📊 Current Schema Status

| Feature | Status | Priority |
|---------|--------|----------|
| Basic Tables | ✅ Complete | - |
| User Management | ✅ Complete | - |
| Flight Management | ✅ Complete | - |
| Booking System | ✅ Complete | - |
| Payment Method Tracking | ⚠️ Missing | Medium |
| Message-Flight Link | ⚠️ Missing | Medium |
| Per-City Times | ⚠️ Optional | Low |
| Updated Timestamps | ⚠️ Missing | Low |
| Performance Indexes | ⚠️ Missing | Medium |

---

## ✅ Conclusion

**The current schema is functional and covers all core requirements.** The missing items are enhancements that would improve functionality and performance, but aren't critical for the system to work.

**Must Have:** None - Current schema works ✅

**Should Have:** 
- Payment method field (if cash payments needed)
- Message-flight relationship (for better UX)

**Nice to Have:**
- Updated timestamps
- Performance indexes
- Per-city times (if multi-stop flights need different times)

---

## 🚀 Next Steps

1. **If you need cash payments:** Add `payment_method` field
2. **If you want flight-specific messages:** Add `flight_id` to messages
3. **For better performance:** Add the recommended indexes
4. **For consistency:** Add `updated_at` to passengers/companies tables

