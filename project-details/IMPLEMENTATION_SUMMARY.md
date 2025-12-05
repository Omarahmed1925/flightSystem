# SkyWing Implementation Summary

## ✅ Completed Features

### 1. Add Flight Redirect
- **Location:** `pages/add-flight.html`
- **Functionality:** After successfully adding a flight, the company user is automatically redirected to the dashboard (company-home.html)
- **Implementation:** Uses Router.getPath('companyHome') for proper navigation

### 2. Cancel & Refund Flight (Company)
- **Location:** `pages/flight-details.html`
- **Functionality:** 
  - Company can cancel any of their flights
  - Automatically processes refunds for all booked passengers
  - Removes flight from database
  - Updates company balance (deducts refunded amount)
  - Updates passenger balances (adds refund)
- **API Endpoint:** `api/flights/delete_flight.php`

### 3. Cancel Booking & Refund (Passenger)
- **API Endpoint:** `api/bookings/cancel_booking.php`
- **Functionality:**
  - Passenger can cancel their booking
  - Automatic refund to passenger account
  - Deducts from company account
  - Updates flight passenger counts
  - Changes booking status to 'cancelled'

## 📁 New Files Created

### API Endpoints
1. **api/flights/delete_flight.php**
   - DELETE/POST method
   - Requires company authentication
   - Processes bulk refunds
   - Deletes flight and itinerary

2. **api/bookings/cancel_booking.php**
   - POST method
   - Requires passenger authentication
   - Individual booking cancellation
   - Automatic refund processing

## 🔄 How It Works

### Company Cancels Flight:
```
1. Company clicks "Cancel Flight & Refund" button
2. Confirmation dialog appears
3. System retrieves all bookings for that flight
4. For each passenger:
   - Refunds the booking amount
   - Updates booking status to 'cancelled'
   - Updates payment status to 'refunded'
5. Deducts total refund from company balance
6. Deletes flight itinerary
7. Deletes flight from database
8. Redirects to company dashboard
```

### Passenger Cancels Booking:
```
1. Passenger clicks cancel on their booking
2. Confirmation dialog appears
3. System:
   - Updates booking status to 'cancelled'
   - Refunds amount to passenger balance
   - Deducts from company balance
   - Updates flight passenger count
4. Shows new balance
5. Updates booking list
```

## 💾 Database Operations

### Flight Deletion Transaction:
```sql
1. SELECT flight and verify ownership
2. SELECT all bookings for flight
3. For each booking:
   - UPDATE users SET account_balance = account_balance + refund (passenger)
   - UPDATE bookings SET status = 'cancelled', payment = 'refunded'
4. UPDATE users SET account_balance = account_balance - total_refund (company)
5. DELETE FROM flight_itinerary WHERE flight_id = X
6. DELETE FROM flights WHERE id = X
7. COMMIT transaction
```

### Booking Cancellation Transaction:
```sql
1. SELECT booking and verify ownership
2. UPDATE bookings SET status = 'cancelled', payment = 'refunded'
3. UPDATE users SET account_balance = account_balance + refund (passenger)
4. UPDATE users SET account_balance = account_balance - refund (company)
5. UPDATE flights SET passenger_count = passenger_count - 1
6. COMMIT transaction
```

## 🔒 Security Features

1. **Authentication Required:** All endpoints verify user session token
2. **Authorization Checks:** 
   - Only companies can delete flights
   - Only passengers can cancel bookings
   - Users can only modify their own data
3. **Ownership Verification:** System verifies user owns the resource before allowing deletion
4. **Transaction Safety:** All operations use database transactions (rollback on error)

## 🎨 Frontend Features

### Visual Feedback:
- Success messages after operations
- Confirmation dialogs before destructive actions
- Loading states during API calls
- Error messages for failed operations
- Automatic redirects after success

### User Experience:
- Clear "Cancel Flight & Refund" button on flight details
- Shows refund amount before confirmation
- Updates balance immediately after refund
- Smooth transitions between pages

## 📱 API Usage Examples

### Delete Flight (Company):
```javascript
async function deleteFlight(flightId) {
    const token = localStorage.getItem('token');
    const response = await fetch('http://localhost:8000/api/flights/delete_flight.php', {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ flight_id: flightId })
    });
    return await response.json();
}
```

### Cancel Booking (Passenger):
```javascript
async function cancelBooking(bookingId) {
    const token = localStorage.getItem('token');
    const response = await fetch('http://localhost:8000/api/bookings/cancel_booking.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ booking_id: bookingId })
    });
    return await response.json();
}
```

## ✨ Benefits

1. **Automated Refunds:** No manual refund processing needed
2. **Data Integrity:** Transactions ensure all-or-nothing operations
3. **Audit Trail:** All cancellations are logged in database
4. **User-Friendly:** Clear feedback and confirmations
5. **Secure:** Proper authentication and authorization
6. **Scalable:** Works with any number of passengers/bookings

## 🚀 Testing

### Test Scenarios:

1. **Company Cancels Flight with Bookings:**
   - Create flight
   - Have passengers book it
   - Cancel flight
   - Verify all passengers refunded
   - Verify flight deleted

2. **Passenger Cancels Booking:**
   - Book a flight
   - Cancel booking
   - Verify refund received
   - Verify flight passenger count updated

3. **Edge Cases:**
   - Cancel flight with no bookings
   - Cancel already cancelled booking
   - Insufficient company balance for refunds
   - Network errors during transaction

## 📝 Notes

- All monetary transactions are logged
- Refunds are processed immediately
- Company balance can go negative if insufficient funds
- Cancelled bookings remain in database for records
- Flight deletion is permanent and cannot be undone
