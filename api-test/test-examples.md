# API Test Examples

This file contains example API requests using cURL and JavaScript fetch.

## Authentication

### Login
```bash
curl -X POST http://localhost:8000/api/auth/login.php \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "abc123def456...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "type": "passenger",
    "account": 1000.00
  }
}
```

### Register
```bash
curl -X POST http://localhost:8000/api/auth/register.php \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "password123",
    "name": "Jane Doe",
    "tel": "+1234567890",
    "user_type": "passenger"
  }'
```

---

## Flights

### Get All Flights
```bash
curl -X GET "http://localhost:8000/api/flights/get_flights.php?status=active"
```

### Get Company Flights
```bash
curl -X GET "http://localhost:8000/api/flights/get_flights.php?company_id=1&status=active"
```

### Create Flight (Requires Company Auth)
```bash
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

### Update Flight Status
```bash
curl -X POST http://localhost:8000/api/flights/update_status.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "flight_id": 1,
    "status": "completed"
  }'
```

### Delete Flight
```bash
curl -X POST http://localhost:8000/api/flights/delete_flight.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "flight_id": 1
  }'
```

---

## Bookings

### Create Booking (Requires Passenger Auth)
```bash
curl -X POST http://localhost:8000/api/bookings/create_booking.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "flight_id": 1,
    "payment_method": "account"
  }'
```

### Get Bookings
```bash
curl -X GET http://localhost:8000/api/bookings/get_bookings.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Accept Booking (Requires Company Auth)
```bash
curl -X POST http://localhost:8000/api/bookings/accept_booking.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "booking_id": 5
  }'
```

### Cancel Booking
```bash
curl -X POST http://localhost:8000/api/bookings/cancel_booking.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "booking_id": 5
  }'
```

---

## Messages

### Send Message
```bash
curl -X POST http://localhost:8000/api/messages/send_message.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "receiver_id": 2,
    "subject": "Regarding Flight ABC-123",
    "message": "Hello, I have a question about the flight.",
    "flight_id": 5
  }'
```

### Get Messages
```bash
# Get received messages
curl -X GET "http://localhost:8000/api/messages/get_messages.php?type=received" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Get sent messages
curl -X GET "http://localhost:8000/api/messages/get_messages.php?type=sent" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Mark Message as Read
```bash
curl -X POST http://localhost:8000/api/messages/mark_read.php \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "message_id": 5
  }'
```

---

## JavaScript Fetch Examples

### Login
```javascript
const response = await fetch('http://localhost:8000/api/auth/login.php', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const data = await response.json();
const token = data.token;
localStorage.setItem('token', token);
```

### Create Flight (Authenticated)
```javascript
const token = localStorage.getItem('token');

const response = await fetch('http://localhost:8000/api/flights/create_flight.php', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    flight_name: 'Flight to Paris',
    fees: 500.00,
    max_passengers: 100,
    itinerary: ['New York', 'Paris'],
    departure_date: '2024-12-15',
    departure_time: '10:00:00',
    arrival_date: '2024-12-15',
    arrival_time: '18:00:00'
  })
});

const data = await response.json();
console.log(data);
```

### Get Flights
```javascript
const response = await fetch('http://localhost:8000/api/flights/get_flights.php?status=active');
const data = await response.json();
console.log(data.flights);
```

---

## Testing Checklist

- [ ] Register a new user (passenger)
- [ ] Register a new company
- [ ] Login as passenger
- [ ] Login as company
- [ ] Create a flight (company)
- [ ] Get all flights
- [ ] Get company flights
- [ ] Book a flight (passenger)
- [ ] Get bookings (passenger)
- [ ] Get bookings (company)
- [ ] Accept booking (company)
- [ ] Send message
- [ ] Get messages
- [ ] Mark message as read
- [ ] Update flight status
- [ ] Cancel booking
- [ ] Delete flight

---

## Common Error Responses

### 400 Bad Request
```json
{
  "message": "Required fields: email, password, name, user_type"
}
```

### 401 Unauthorized
```json
{
  "message": "Unauthorized. Please login"
}
```

### 403 Forbidden
```json
{
  "message": "Unauthorized. Only companies can create flights"
}
```

### 404 Not Found
```json
{
  "message": "Flight not found"
}
```

### 409 Conflict
```json
{
  "message": "Email already registered"
}
```

### 500 Server Error
```json
{
  "message": "Database error: ..."
}
```







