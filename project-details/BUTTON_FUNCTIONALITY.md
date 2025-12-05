# Flight Details Button Functionality

## Overview
The flight details page has two buttons for managing flights:

### 1. ✅ Mark as Completed (Green Button)
- **Action:** Updates flight status to 'completed' in database
- **API Endpoint:** `POST /api/flights/update_status.php`
- **What it does:**
  - Changes flight status from 'active' to 'completed'
  - Moves all pending passengers to registered
  - Updates all pending bookings to 'completed' status
  - Does NOT delete the flight (keeps it for records)

### 2. ❌ Cancel Flight & Refund (Red Button)
- **Action:** Deletes flight from database and processes refunds
- **API Endpoint:** `POST /api/flights/delete_flight.php`
- **What it does:**
  - Refunds ALL passengers (both pending and registered)
  - Deducts refund amount from company balance
  - Adds refund amount to each passenger balance
  - Updates booking status to 'cancelled'
  - Deletes flight itinerary
  - **PERMANENTLY DELETES** the flight from database
  - Redirects to company dashboard

## API Endpoints

### Update Flight Status
```http
POST /api/flights/update_status.php
Authorization: Bearer {token}
Content-Type: application/json

{
  "flight_id": 1,
  "status": "completed"
}

Response:
{
  "message": "Flight status updated successfully",
  "new_status": "completed"
}
```

**Valid Statuses:**
- `active` - Flight is active and accepting bookings
- `completed` - Flight has been completed
- `cancelled` - Flight was cancelled (but not deleted)

### Delete Flight
```http
POST /api/flights/delete_flight.php
Authorization: Bearer {token}
Content-Type: application/json

{
  "flight_id": 1
}

Response:
{
  "message": "Flight cancelled and deleted successfully",
  "refunded_passengers": 5,
  "total_refunded": 1499.95
}
```

## Database Operations

### Mark as Completed:
```sql
BEGIN TRANSACTION;

-- Update flight status
UPDATE flights 
SET status = 'completed', updated_at = NOW() 
WHERE id = :flight_id;

-- Update all bookings
UPDATE bookings 
SET booking_status = 'completed' 
WHERE flight_id = :flight_id 
AND booking_status IN ('pending', 'confirmed');

-- Move pending to registered
UPDATE flights 
SET registered_passengers = registered_passengers + pending_passengers,
    pending_passengers = 0
WHERE id = :flight_id;

COMMIT;
```

### Cancel & Delete Flight:
```sql
BEGIN TRANSACTION;

-- Get all bookings
SELECT * FROM bookings WHERE flight_id = :flight_id;

-- For each booking:
-- Refund passenger
UPDATE users 
SET account_balance = account_balance + :refund_amount 
WHERE id = :passenger_id;

-- Update booking
UPDATE bookings 
SET booking_status = 'cancelled', payment_status = 'refunded' 
WHERE id = :booking_id;

-- Deduct from company
UPDATE users 
SET account_balance = account_balance - :total_refund 
WHERE id = :company_id;

-- Delete itinerary
DELETE FROM flight_itinerary WHERE flight_id = :flight_id;

-- Delete flight
DELETE FROM flights WHERE id = :flight_id;

COMMIT;
```

## Frontend Implementation

### Location
`pages/flight-details.html`

### Functions

#### markAsCompleted()
```javascript
window.markAsCompleted = async function() {
    // 1. Confirm action
    // 2. Get auth token
    // 3. Call API to update status
    // 4. Show success message
    // 5. Reload flight details
}
```

#### cancelFlight()
```javascript
window.cancelFlight = async function() {
    // 1. Confirm action (with warning)
    // 2. Get auth token
    // 3. Call API to delete flight
    // 4. Show refund details
    // 5. Redirect to dashboard
}
```

## Security

### Authorization:
- Only company users can access these functions
- Must be the owner of the flight
- Requires valid session token

### Validation:
- Flight ID must exist
- User must own the flight
- All operations use database transactions

## User Experience

### Mark as Completed:
1. User clicks green button
2. Confirmation dialog: "Are you sure you want to mark this flight as completed?"
3. If confirmed:
   - Shows loading state
   - Updates status in database
   - Shows success message
   - Reloads page to show updated status
4. If cancelled: No action taken

### Cancel Flight:
1. User clicks red button
2. Warning dialog: "Are you sure you want to cancel this flight? All passengers will be refunded and the flight will be deleted."
3. If confirmed:
   - Shows loading state
   - Processes all refunds
   - Deletes flight
   - Shows refund summary
   - Redirects to dashboard
4. If cancelled: No action taken

## Error Handling

### Common Errors:
- **401 Unauthorized:** User not logged in or token expired
- **403 Forbidden:** User doesn't own the flight
- **404 Not Found:** Flight doesn't exist
- **500 Server Error:** Database error

### Error Messages:
- Network errors: "Network error. Please check your connection."
- Auth errors: "Unauthorized. Please login again."
- Not found: "Flight not found or you don't have permission."
- Server errors: "Failed to update/delete flight: [error details]"

## Testing

### Test Mark as Completed:
1. Create a flight
2. Have passengers book it
3. Click "Mark as Completed"
4. Verify:
   - Flight status changed to 'completed'
   - Pending passengers moved to registered
   - Bookings updated to 'completed'
   - Flight still exists in database

### Test Cancel & Refund:
1. Create a flight
2. Have passengers book it
3. Note passenger and company balances
4. Click "Cancel Flight & Refund"
5. Verify:
   - All passengers refunded
   - Company balance reduced
   - Flight deleted from database
   - Redirected to dashboard

## Notes

- **Mark as Completed** is reversible (can change status back)
- **Cancel & Refund** is PERMANENT (cannot be undone)
- Both operations are atomic (all-or-nothing)
- All monetary transactions are logged
- Refunds are processed immediately
