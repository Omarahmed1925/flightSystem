# SkyWing Flight Booking System - Backend Setup

## Requirements
- PHP 7.4 or higher
- MySQL 5.7 or higher
- Apache/Nginx web server
- XAMPP/WAMP/MAMP (recommended for local development)

## Installation Steps

### 1. Database Setup

1. Start your MySQL server (via XAMPP/WAMP control panel)
2. Open phpMyAdmin or MySQL command line
3. Import the database schema:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   Or manually execute the SQL file in phpMyAdmin

### 2. Configure Database Connection

Edit `config/database.php` and update the following if needed:
```php
private $host = "localhost";
private $db_name = "skywing_db";
private $username = "root";
private $password = "";  // Your MySQL password
```

### 3. Directory Structure

```
skywing/
├── api/
│   ├── auth/
│   │   ├── login.php
│   │   └── register.php
│   ├── flights/
│   │   ├── get_flights.php
│   │   └── create_flight.php
│   ├── bookings/
│   │   ├── create_booking.php
│   │   └── get_bookings.php
│   └── middleware/
│       └── auth.php
├── config/
│   └── database.php
├── database/
│   └── schema.sql
└── pages/
    └── (your HTML files)
```

### 4. Test Accounts

After running the schema.sql, you'll have these test accounts:

**Company Account:**
- Email: company@test.com
- Password: 123456

**Passenger Account:**
- Email: passenger@test.com
- Password: 123456

## API Endpoints

### Authentication

#### Login
```
POST /api/auth/login.php
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "message": "Login successful",
  "token": "session_token_here",
  "user": { ... }
}
```

#### Register
```
POST /api/auth/register.php
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "tel": "1234567890",
  "user_type": "passenger" // or "company"
}
```

### Flights

#### Get All Flights
```
GET /api/flights/get_flights.php
Optional params: ?company_id=1&status=active&from=New York&to=London
```

#### Create Flight (Company only)
```
POST /api/flights/create_flight.php
Authorization: Bearer {token}
Content-Type: application/json

{
  "flight_name": "Morning Express",
  "fees": 299.99,
  "max_passengers": 150,
  "itinerary": ["New York", "London", "Paris"],
  "departure_date": "2024-12-25",
  "departure_time": "08:00:00",
  "arrival_date": "2024-12-25",
  "arrival_time": "20:00:00"
}
```

### Bookings

#### Create Booking (Passenger only)
```
POST /api/bookings/create_booking.php
Authorization: Bearer {token}
Content-Type: application/json

{
  "flight_id": 1
}
```

#### Get Bookings
```
GET /api/bookings/get_bookings.php
Authorization: Bearer {token}
```

#### Cancel Booking (Passenger only)
```
POST /api/bookings/cancel_booking.php
Authorization: Bearer {token}
Content-Type: application/json

{
  "booking_id": 1
}

Response:
{
  "message": "Booking cancelled successfully",
  "refund_amount": 299.99,
  "new_balance": 1299.99
}
```

### Flight Management

#### Delete Flight (Company only)
```
DELETE /api/flights/delete_flight.php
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

## Frontend Integration

Update your JavaScript files to use the API:

```javascript
// Example: Login
async function login(email, password) {
    const response = await fetch('http://localhost/skywing/api/auth/login.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        return data;
    } else {
        throw new Error(data.message);
    }
}

// Example: Get Flights
async function getFlights(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`http://localhost/skywing/api/flights/get_flights.php?${params}`);
    return await response.json();
}

// Example: Create Booking
async function createBooking(flightId) {
    const token = localStorage.getItem('token');
    const response = await fetch('http://localhost/skywing/api/bookings/create_booking.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ flight_id: flightId })
    });
    
    return await response.json();
}
```

## Security Notes

1. **Password Hashing**: Passwords are hashed using bcrypt
2. **Session Tokens**: 64-character random tokens with 24-hour expiry
3. **SQL Injection Protection**: All queries use prepared statements
4. **CORS**: Currently set to allow all origins for development. Restrict in production:
   ```php
   header("Access-Control-Allow-Origin: https://yourdomain.com");
   ```

## Troubleshooting

### CORS Issues
If you get CORS errors, ensure your API files have these headers:
```php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
```

### Database Connection Failed
- Check MySQL is running
- Verify credentials in `config/database.php`
- Ensure database `skywing_db` exists

### 404 Errors
- Check file paths are correct
- Ensure `.htaccess` allows PHP execution
- Verify Apache mod_rewrite is enabled

## Production Deployment

1. Change database credentials
2. Restrict CORS to your domain
3. Enable HTTPS
4. Set proper file permissions (644 for files, 755 for directories)
5. Disable error display:
   ```php
   ini_set('display_errors', 0);
   error_reporting(0);
   ```

## Database Backup

```bash
mysqldump -u root -p skywing_db > backup.sql
```

## Support

For issues or questions, check the code comments or database schema.
