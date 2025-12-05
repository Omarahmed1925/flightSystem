# Flight System API Documentation

## Base URL
```
http://localhost:8000/api
```

## Authentication

Most endpoints require authentication using a Bearer token. Include the token in the Authorization header:

```
Authorization: Bearer <your_token>
```

Tokens are obtained through the login endpoint and expire after 24 hours.

---

## Endpoints

### Authentication

#### 1. Login
**POST** `/auth/login.php`

Authenticate a user and receive a session token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "token": "abc123def456...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "tel": "+1234567890",
    "type": "passenger",
    "account": 1000.00,
    "bio": null,
    "address": null,
    "location": null,
    "username": null,
    "logo": null,
    "photo": null,
    "passport_img": null
  }
}
```

**Error Responses:**
- `400` - Email and password are required
- `401` - Invalid email or password
- `500` - Database error

---

#### 2. Register
**POST** `/auth/register.php`

Register a new user (passenger or company).

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "password": "password123",
  "name": "John Doe",
  "tel": "+1234567890",
  "user_type": "passenger",
  "bio": "Optional bio for companies",
  "address": "Optional address for companies",
  "location": "Optional location for companies",
  "username": "Optional username for companies"
}
```

**Response (201 Created):**
```json
{
  "message": "Registration successful",
  "user_id": 5
}
```

**Error Responses:**
- `400` - Required fields missing or invalid user type
- `409` - Email already registered
- `500` - Registration failed

**Notes:**
- `user_type` must be either `"passenger"` or `"company"`
- Company-specific fields (`bio`, `address`, `location`, `username`) are optional

---

### Flights

#### 3. Get Flights
**GET** `/flights/get_flights.php`

Retrieve flights with optional filtering.

**Query Parameters:**
- `company_id` (optional) - Filter by company ID
- `status` (optional) - Filter by status (`active`, `completed`, `cancelled`). Default: `active`
- `from` (optional) - Filter by departure city
- `to` (optional) - Filter by arrival city

**Example:**
```
GET /flights/get_flights.php?company_id=1&status=active
GET /flights/get_flights.php?from=New York&to=London
```

**Response (200 OK):**
```json
{
  "count": 2,
  "flights": [
    {
      "id": 1,
      "name": "Flight to Paris",
      "code": "ABC-20241201-1234",
      "companyId": 1,
      "companyName": "Airline Company",
      "fees": 500.00,
      "maxPassengers": 100,
      "registeredPassengers": 25,
      "pendingPassengers": 5,
      "availableSeats": 75,
      "itinerary": ["New York", "Paris", "London"],
      "departureDate": "2024-12-15",
      "departureTime": "10:00:00",
      "arrivalDate": "2024-12-15",
      "arrivalTime": "18:00:00",
      "status": "active"
    }
  ]
}
```

**Error Responses:**
- `500` - Database error

---

#### 4. Create Flight
**POST** `/flights/create_flight.php`

Create a new flight. **Requires Company Authentication**

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "flight_name": "Flight to Paris",
  "fees": 500.00,
  "max_passengers": 100,
  "itinerary": ["New York", "Paris", "London"],
  "departure_date": "2024-12-15",
  "departure_time": "10:00:00",
  "arrival_date": "2024-12-15",
  "arrival_time": "18:00:00"
}
```

**Response (201 Created):**
```json
{
  "message": "Flight created successfully",
  "flight_id": 5,
  "flight_code": "ABC-20241201-5678"
}
```

**Error Responses:**
- `400` - Required fields missing
- `403` - Unauthorized (not a company user)
- `500` - Failed to create flight

**Notes:**
- Flight code is auto-generated: `{COMPANY_PREFIX}-{DATE}-{RANDOM}`
- `itinerary` is an array of city names in order

---

#### 5. Update Flight Status
**POST** `/flights/update_status.php`

Update flight status (e.g., mark as completed). **Requires Company Authentication**

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "flight_id": 1,
  "status": "completed"
}
```

**Valid Status Values:**
- `active` - Flight is active
- `completed` - Flight has been completed
- `cancelled` - Flight has been cancelled

**Response (200 OK):**
```json
{
  "message": "Flight status updated successfully",
  "flight_id": 1,
  "status": "completed"
}
```

**Error Responses:**
- `400` - Flight ID and status required, or invalid status
- `403` - Unauthorized (not a company user or not flight owner)
- `404` - Flight not found
- `500` - Failed to update status

**Notes:**
- When status is set to `completed`, all associated bookings are also marked as `completed`
- Only the flight owner (company) can update the status

---

#### 6. Delete Flight
**POST** or **DELETE** `/flights/delete_flight.php`

Delete a flight and process refunds for all passengers. **Requires Company Authentication**

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "flight_id": 1
}
```

**Response (200 OK):**
```json
{
  "message": "Flight deleted successfully",
  "total_refunded": 2500.00,
  "refunded_passengers": 5
}
```

**Error Responses:**
- `400` - Flight ID required
- `403` - Unauthorized (not a company user or not flight owner)
- `404` - Flight not found
- `500` - Failed to delete flight

**Notes:**
- All passengers with confirmed or pending bookings are automatically refunded
- Passenger balances are updated
- Company balance is reduced by refunded amounts

---

### Bookings

#### 7. Create Booking
**POST** `/bookings/create_booking.php`

Book a flight. **Requires Passenger Authentication**

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "flight_id": 1,
  "payment_method": "account"
}
```

**Response (201 Created):**
```json
{
  "message": "Booking created successfully",
  "booking_id": 10,
  "new_balance": 500.00
}
```

**Error Responses:**
- `400` - Flight ID required, or no available seats
- `403` - Unauthorized (not a passenger)
- `404` - Flight not found or not active
- `409` - Already booked this flight
- `500` - Booking failed

**Notes:**
- Booking is created with `pending` status
- Balance can go negative (no balance check enforced)
- Payment is deducted from passenger account and added to company account

---

#### 8. Get Bookings
**GET** `/bookings/get_bookings.php`

Get bookings for the authenticated user. **Requires Authentication**

**Headers:**
```
Authorization: Bearer <token>
```

**Response for Passengers (200 OK):**
```json
{
  "count": 2,
  "bookings": [
    {
      "id": 1,
      "flightId": 5,
      "flightName": "Flight to Paris",
      "flightCode": "ABC-20241201-1234",
      "companyName": "Airline Company",
      "itinerary": ["New York", "Paris"],
      "departureDate": "2024-12-15",
      "departureTime": "10:00:00",
      "bookingStatus": "confirmed",
      "paymentStatus": "paid",
      "amountPaid": 500.00,
      "bookingDate": "2024-12-01 10:30:00"
    }
  ]
}
```

**Response for Companies (200 OK):**
```json
{
  "count": 2,
  "bookings": [
    {
      "id": 1,
      "flightId": 5,
      "flightName": "Flight to Paris",
      "flightCode": "ABC-20241201-1234",
      "passengerName": "John Doe",
      "passengerEmail": "john@example.com",
      "passengerTel": "+1234567890",
      "bookingStatus": "pending",
      "paymentStatus": "paid",
      "amountPaid": 500.00,
      "bookingDate": "2024-12-01 10:30:00"
    }
  ]
}
```

**Error Responses:**
- `401` - Unauthorized
- `500` - Database error

**Booking Status Values:**
- `pending` - Awaiting company approval
- `confirmed` - Approved by company
- `completed` - Flight completed
- `cancelled` - Booking cancelled

---

#### 9. Accept Booking
**POST** `/bookings/accept_booking.php`

Accept a pending booking (move to confirmed). **Requires Company Authentication**

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "booking_id": 5
}
```

**Response (200 OK):**
```json
{
  "message": "Booking accepted successfully",
  "booking_id": 5
}
```

**Error Responses:**
- `400` - Booking ID required, or booking is not pending
- `403` - Unauthorized (not a company user)
- `404` - Booking not found or no permission
- `500` - Failed to accept booking

**Notes:**
- Changes booking status from `pending` to `confirmed`
- Updates flight passenger counts (decreases pending, increases registered)

---

#### 10. Cancel Booking
**POST** `/bookings/cancel_booking.php`

Cancel a booking and process refund. **Requires Authentication**

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "booking_id": 5
}
```

**Response (200 OK):**
```json
{
  "message": "Booking cancelled successfully",
  "refund_amount": 500.00
}
```

**Error Responses:**
- `400` - Booking ID required
- `401` - Unauthorized
- `404` - Booking not found
- `500` - Failed to cancel booking

**Notes:**
- Refund is processed automatically
- Passenger balance is updated
- Company balance is reduced

---

### Messages

#### 11. Send Message
**POST** `/messages/send_message.php`

Send a message to another user. **Requires Authentication**

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "receiver_id": 2,
  "subject": "Regarding Flight ABC-123",
  "message": "Hello, I have a question about the flight.",
  "flight_id": 5
}
```

**Response (201 Created):**
```json
{
  "message": "Message sent successfully",
  "message_id": 10,
  "receiver": {
    "id": 2,
    "name": "Company Name",
    "type": "company"
  }
}
```

**Error Responses:**
- `400` - Receiver ID and message required
- `401` - Unauthorized
- `404` - Receiver not found
- `500` - Failed to send message

**Notes:**
- `subject` and `flight_id` are optional
- Messages are stored with `is_read = false` by default

---

#### 12. Get Messages
**GET** `/messages/get_messages.php`

Get messages for the authenticated user. **Requires Authentication**

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `type` (optional) - `received` (default) or `sent`

**Example:**
```
GET /messages/get_messages.php?type=received
GET /messages/get_messages.php?type=sent
```

**Response (200 OK):**
```json
{
  "count": 3,
  "unread_count": 2,
  "messages": [
    {
      "id": 1,
      "subject": "Regarding Flight ABC-123",
      "message": "Hello, I have a question...",
      "isRead": false,
      "createdAt": "2024-12-01 10:30:00",
      "sender": {
        "id": 2,
        "name": "John Doe",
        "type": "passenger"
      }
    }
  ]
}
```

**Error Responses:**
- `401` - Unauthorized
- `500` - Database error

**Notes:**
- Received messages are sorted by read status (unread first), then by date
- Sent messages are sorted by date (newest first)

---

#### 13. Mark Message as Read
**POST** `/messages/mark_read.php`

Mark a message as read. **Requires Authentication**

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "message_id": 5
}
```

**Response (200 OK):**
```json
{
  "message": "Message marked as read",
  "message_id": 5
}
```

**Error Responses:**
- `400` - Message ID required
- `401` - Unauthorized
- `404` - Message not found
- `500` - Failed to mark as read

**Notes:**
- Only the message receiver can mark it as read

---

## Error Response Format

All error responses follow this format:

```json
{
  "message": "Error description"
}
```

## HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `405` - Method Not Allowed
- `409` - Conflict (e.g., duplicate email)
- `500` - Internal Server Error

## Data Types

### User Types
- `passenger` - Regular passenger user
- `company` - Airline company user

### Flight Status
- `active` - Flight is active and accepting bookings
- `completed` - Flight has been completed
- `cancelled` - Flight has been cancelled

### Booking Status
- `pending` - Awaiting company approval
- `confirmed` - Approved by company
- `completed` - Flight completed
- `cancelled` - Booking cancelled

### Payment Status
- `paid` - Payment completed
- `pending` - Payment pending
- `refunded` - Payment refunded

## Rate Limiting

Currently, there are no rate limits enforced. However, it's recommended to implement rate limiting in production.

## CORS

All endpoints support CORS with `Access-Control-Allow-Origin: *` for development. In production, this should be restricted to specific domains.

## Testing

You can test the API using:
- **Postman** - Import the endpoints and test with sample data
- **cURL** - Use command-line requests
- **Swagger UI** - Import this documentation into Swagger UI for interactive testing

### Example cURL Request

```bash
# Login
curl -X POST http://localhost:8000/api/auth/login.php \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Get Flights (with authentication)
curl -X GET http://localhost:8000/api/flights/get_flights.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Create Flight (with authentication)
curl -X POST http://localhost:8000/api/flights/create_flight.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "flight_name": "Flight to Paris",
    "fees": 500.00,
    "max_passengers": 100,
    "itinerary": ["New York", "Paris"],
    "departure_date": "2024-12-15",
    "departure_time": "10:00:00",
    "arrival_date": "2024-12-15",
    "arrival_time": "18:00:00"
  }'
```

---

## Version

**API Version:** 1.0  
**Last Updated:** December 2024

