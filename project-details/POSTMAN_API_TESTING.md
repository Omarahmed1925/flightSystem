# SkyWing API Endpoints - Postman Testing Guide

## Base URL
```
http://localhost:8000/api
```
or
```
http://localhost/skywing/api
```
(Depending on your server setup)

---

## 🔐 Authentication Endpoints

### 1. Register User
**Endpoint:** `POST /api/auth/register.php`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "email": "test@example.com",
  "password": "password123",
  "name": "John Doe",
  "tel": "1234567890",
  "user_type": "passenger"
}
```

**For Company Registration:**
```json
{
  "email": "company@example.com",
  "password": "password123",
  "name": "SkyWing Airlines",
  "tel": "1234567890",
  "user_type": "company",
  "bio": "Leading airline company",
  "address": "123 Airport Road",
  "location": "New York",
  "username": "skywing_airlines"
}
```

**Success Response (201):**
```json
{
  "message": "Registration successful",
  "user_id": 1
}
```

**Error Responses:**
- `400` - Missing required fields
- `409` - Email already registered
- `500` - Server error

---

### 2. Login
**Endpoint:** `POST /api/auth/login.php`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "message": "Login successful",
  "token": "a1b2c3d4e5f6...",
  "user": {
    "id": 1,
    "email": "test@example.com",
    "name": "John Doe",
    "tel": "1234567890",
    "type": "passenger",
    "account": 1000.00,
    "photo": null,
    "passport_img": null
  }
}
```

**Error Responses:**
- `400` - Email and password required
- `401` - Invalid email or password
- `500` - Server error

**⚠️ IMPORTANT:** Save the `token` from the response - you'll need it for authenticated endpoints!

---

## ✈️ Flight Endpoints

### 3. Get All Flights
**Endpoint:** `GET /api/flights/get_flights.php`

**Headers:** None required

**Query Parameters (Optional):**
- `company_id` - Filter by company ID
- `status` - Filter by status (active/completed)
- `from` - Filter by departure city
- `to` - Filter by destination city

**Example URLs:**
```
GET /api/flights/get_flights.php
GET /api/flights/get_flights.php?status=active
GET /api/flights/get_flights.php?from=New York&to=London
GET /api/flights/get_flights.php?company_id=1&status=active
```

**Success Response (200):**
```json
[
  {
    "id": 1,
    "company_id": 1,
    "company_name": "SkyWing Airlines",
    "flight_name": "Morning Express",
    "flight_code": "SWA-20241225-1234",
    "fees": 299.99,
    "max_passengers": 150,
    "registered_passengers": 10,
    "pending_passengers": 5,
    "departure_date": "2024-12-25",
    "departure_time": "08:00:00",
    "arrival_date": "2024-12-25",
    "arrival_time": "20:00:00",
    "status": "active",
    "itinerary": "New York → London → Paris"
  }
]
```

---

### 4. Create Flight (Company Only)
**Endpoint:** `POST /api/flights/create_flight.php`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {your_token_here}
```

**Body (JSON):**
```json
{
  "flight_name": "Evening Express",
  "fees": 349.99,
  "max_passengers": 200,
  "itinerary": ["New York", "London", "Paris"],
  "departure_date": "2024-12-26",
  "departure_time": "18:00:00",
  "arrival_date": "2024-12-27",
  "arrival_time": "06:00:00"
}
```

**Success Response (201):**
```json
{
  "message": "Flight created successfully",
  "flight_id": 5,
  "flight_code": "SWA-20241226-5678"
}
```

**Error Responses:**
- `400` - Missing required fields
- `401` - Unauthorized (no token or invalid token)
- `403` - Forbidden (not a company user)
- `500` - Server error

---

### 5. Delete Flight (Company Only)
**Endpoint:** `DELETE /api/flights/delete_flight.php`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {your_token_here}
```

**Body (JSON):**
```json
{
  "flight_id": 1
}
```

**Success Response (200):**
```json
{
  "message": "Flight cancelled and deleted successfully",
  "refunded_passengers": 5,
  "total_refunded": 1499.95
}
```

**Error Responses:**
- `400` - Flight ID required
- `401` - Unauthorized
- `403` - Forbidden (not a company user or not flight owner)
- `404` - Flight not found
- `500` - Server error

---

## 🎫 Booking Endpoints

### 6. Create Booking (Passenger Only)
**Endpoint:** `POST /api/bookings/create_booking.php`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {your_token_here}
```

**Body (JSON):**
```json
{
  "flight_id": 1
}
```

**Success Response (201):**
```json
{
  "message": "Booking created successfully",
  "booking_id": 10,
  "new_balance": 700.01
}
```

**Error Responses:**
- `400` - Flight ID required / No available seats / Insufficient balance
- `401` - Unauthorized
- `403` - Forbidden (not a passenger user)
- `404` - Flight not found
- `409` - Already booked this flight
- `500` - Server error

---

### 7. Get Bookings
**Endpoint:** `GET /api/bookings/get_bookings.php`

**Headers:**
```
Authorization: Bearer {your_token_here}
```

**Query Parameters (Optional):**
- `status` - Filter by booking status (pending/confirmed/cancelled)
- `passenger_id` - Get bookings for specific passenger (admin only)
- `flight_id` - Get bookings for specific flight

**Example URLs:**
```
GET /api/bookings/get_bookings.php
GET /api/bookings/get_bookings.php?status=pending
GET /api/bookings/get_bookings.php?flight_id=1
```

**Success Response (200):**
```json
[
  {
    "id": 1,
    "passenger_id": 2,
    "passenger_name": "John Doe",
    "flight_id": 1,
    "flight_name": "Morning Express",
    "flight_code": "SWA-20241225-1234",
    "booking_status": "pending",
    "payment_status": "paid",
    "amount_paid": 299.99,
    "booking_date": "2024-12-20 10:30:00"
  }
]
```

**Error Responses:**
- `401` - Unauthorized
- `500` - Server error

---

### 8. Cancel Booking (Passenger Only)
**Endpoint:** `POST /api/bookings/cancel_booking.php`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer {your_token_here}
```

**Body (JSON):**
```json
{
  "booking_id": 1
}
```

**Success Response (200):**
```json
{
  "message": "Booking cancelled successfully",
  "refund_amount": 299.99,
  "new_balance": 1299.99
}
```

**Error Responses:**
- `400` - Booking ID required
- `401` - Unauthorized
- `403` - Forbidden (not a passenger user or not booking owner)
- `404` - Booking not found
- `500` - Server error

---

## 📋 Postman Collection Setup

### Step 1: Create Environment Variables

In Postman, create a new Environment with these variables:

| Variable Name | Initial Value | Current Value |
|--------------|---------------|---------------|
| `base_url` | `http://localhost:8000/api` | `http://localhost:8000/api` |
| `token` | (empty) | (will be set after login) |
| `user_id` | (empty) | (will be set after login) |
| `flight_id` | (empty) | (will be set after creating flight) |
| `booking_id` | (empty) | (will be set after creating booking) |

### Step 2: Request Examples

#### Login Request
1. Method: `POST`
2. URL: `{{base_url}}/auth/login.php`
3. Headers: `Content-Type: application/json`
4. Body (raw JSON):
```json
{
  "email": "passenger@test.com",
  "password": "123456"
}
```
5. **Tests Tab** (to auto-save token):
```javascript
if (pm.response.code === 200) {
    var jsonData = pm.response.json();
    pm.environment.set("token", jsonData.token);
    pm.environment.set("user_id", jsonData.user.id);
}
```

#### Create Flight Request
1. Method: `POST`
2. URL: `{{base_url}}/flights/create_flight.php`
3. Headers:
   - `Content-Type: application/json`
   - `Authorization: Bearer {{token}}`
4. Body (raw JSON):
```json
{
  "flight_name": "Test Flight",
  "fees": 250.00,
  "max_passengers": 100,
  "itinerary": ["New York", "London"],
  "departure_date": "2024-12-25",
  "departure_time": "10:00:00",
  "arrival_date": "2024-12-25",
  "arrival_time": "22:00:00"
}
```
5. **Tests Tab** (to auto-save flight_id):
```javascript
if (pm.response.code === 201) {
    var jsonData = pm.response.json();
    pm.environment.set("flight_id", jsonData.flight_id);
}
```

#### Create Booking Request
1. Method: `POST`
2. URL: `{{base_url}}/bookings/create_booking.php`
3. Headers:
   - `Content-Type: application/json`
   - `Authorization: Bearer {{token}}`
4. Body (raw JSON):
```json
{
  "flight_id": {{flight_id}}
}
```

---

## 🧪 Test Scenarios

### Scenario 1: Complete User Flow
1. **Register** a new passenger user
2. **Login** with the new user → Save token
3. **Get Flights** to see available flights
4. **Create Booking** for a flight
5. **Get Bookings** to verify booking was created
6. **Cancel Booking** to test cancellation

### Scenario 2: Company Flow
1. **Register** a new company user
2. **Login** with company credentials → Save token
3. **Create Flight** as company
4. **Get Flights** filtered by company_id
5. **Delete Flight** (if needed)

### Scenario 3: Error Handling
1. Try to **Login** with wrong password → Should get 401
2. Try to **Create Flight** without token → Should get 401
3. Try to **Create Flight** as passenger → Should get 403
4. Try to **Create Booking** with insufficient balance → Should get 400
5. Try to **Create Booking** for non-existent flight → Should get 404

---

## 🔧 Common Issues & Solutions

### Issue: CORS Error
**Solution:** The API already includes CORS headers. If you still get CORS errors:
- Make sure you're testing from `localhost` or the same origin
- Check browser console for specific CORS error messages

### Issue: 401 Unauthorized
**Solution:**
- Make sure you've logged in and saved the token
- Check that the token is being sent in the Authorization header
- Format: `Bearer {token}` (with space after "Bearer")
- Token expires after 24 hours - login again to get a new token

### Issue: 500 Server Error
**Solution:**
- Check database connection in `config/database.php`
- Verify database exists and schema is imported
- Check PHP error logs
- Ensure PDO extension is enabled

### Issue: Token Not Working
**Solution:**
- Tokens expire after 24 hours
- Make sure you're using the latest token from login response
- Check that the Authorization header format is correct: `Bearer {token}`

---

## 📝 Test Data

### Test Users (if database is seeded):
**Company:**
- Email: `company@test.com`
- Password: `123456`

**Passenger:**
- Email: `passenger@test.com`
- Password: `123456`

---

## 🎯 Quick Test Checklist

- [ ] Register new user (passenger)
- [ ] Register new user (company)
- [ ] Login as passenger
- [ ] Login as company
- [ ] Get all flights
- [ ] Get flights with filters
- [ ] Create flight (as company)
- [ ] Create booking (as passenger)
- [ ] Get bookings
- [ ] Cancel booking
- [ ] Delete flight (as company)
- [ ] Test error cases (401, 403, 404, 400)

---

## 📌 Notes

1. **Authentication:** Most endpoints require a Bearer token in the Authorization header
2. **User Types:** 
   - Only `company` users can create/delete flights
   - Only `passenger` users can create/cancel bookings
3. **Token Expiry:** Tokens expire after 24 hours
4. **Database:** Make sure MySQL database is running and schema is imported
5. **Server:** Ensure PHP server is running on port 8000 (or adjust base_url)

---

## 🔗 Quick Reference

| Endpoint | Method | Auth Required | User Type |
|----------|--------|---------------|-----------|
| `/auth/register.php` | POST | No | Any |
| `/auth/login.php` | POST | No | Any |
| `/flights/get_flights.php` | GET | No | Any |
| `/flights/create_flight.php` | POST | Yes | Company |
| `/flights/delete_flight.php` | DELETE | Yes | Company |
| `/bookings/create_booking.php` | POST | Yes | Passenger |
| `/bookings/get_bookings.php` | GET | Yes | Any |
| `/bookings/cancel_booking.php` | POST | Yes | Passenger |

---

**Happy Testing! 🚀**


