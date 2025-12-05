# API Integration Guide

## Problem
Accounts created via Postman (API) don't show up in the frontend because:
- **API** stores data in **MySQL database**
- **Frontend** was using **localStorage**

## Solution
I've created `auth-api.js` which connects the frontend to the backend API.

## Setup Steps

### 1. Enable PDO MySQL (If not done)
Run one of these commands in your PHP directory:
```bash
# Option 1: PowerShell script
powershell -ExecutionPolicy Bypass -File enable-pdo.ps1

# Option 2: Batch file
enable_pdo.bat

# Option 3: Manual
# Edit C:\Users\oa718\php-8.5.0-Win32-vs17-x64\php.ini
# Uncomment: extension=pdo_mysql
```

### 2. Install Database
1. Make sure MySQL is running
2. Open: http://localhost:8000/install.php
3. Click "Install Database"

### 3. Update Login Page (Already Done)
The login page now uses `auth-api.js` instead of `auth.js`

### 4. Test the Integration

#### Create Account via Postman:
```
POST http://localhost:8000/api/auth/register.php
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123",
  "name": "Test User",
  "tel": "1234567890",
  "user_type": "passenger"
}
```

#### Login via Frontend:
1. Go to: http://localhost:8000/pages/login.html
2. Enter: test@example.com / password123
3. You should be logged in successfully!

## How It Works

### Old Flow (localStorage):
```
Frontend → localStorage → Frontend
(No database, data lost on clear)
```

### New Flow (API):
```
Frontend → API → MySQL Database → API → Frontend
(Persistent data, shared across devices)
```

## File Changes

### New Files:
- `js/auth-api.js` - API-based authentication
- `js/config.js` - Configuration for API endpoints
- `API_INTEGRATION_GUIDE.md` - This file

### Modified Files:
- `pages/login.html` - Now uses auth-api.js

## Configuration

Edit `js/config.js` to change API URL:
```javascript
const AppConfig = {
    mode: 'api', // or 'localStorage'
    api: {
        baseUrl: 'http://localhost:8000/api',
        // ...
    }
};
```

## Switching Between Modes

### Use API Mode (Recommended):
```html
<script src="../js/auth-api.js"></script>
```

### Use localStorage Mode:
```html
<script src="../js/auth.js"></script>
```

## API Endpoints Used

### Authentication:
- `POST /api/auth/login.php` - Login
- `POST /api/auth/register.php` - Register

### Response Format:
```json
{
  "message": "Login successful",
  "token": "abc123...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "User Name",
    "type": "passenger",
    "account": 1000.00
  }
}
```

## Token Storage

After successful login:
```javascript
localStorage.setItem('token', data.token);
localStorage.setItem('currentUser', JSON.stringify(data.user));
```

The token is used for authenticated requests:
```javascript
headers: {
    'Authorization': `Bearer ${token}`
}
```

## Testing Checklist

- [ ] Database installed successfully
- [ ] Can create account via Postman
- [ ] Can login via frontend with Postman account
- [ ] User data persists after page refresh
- [ ] Can create flights (company)
- [ ] Can book flights (passenger)

## Troubleshooting

### "could not find driver"
- PDO MySQL extension not enabled
- Run enable-pdo.ps1 or enable_pdo.bat
- Restart PHP server

### "Connection refused"
- PHP server not running
- Run: `php -S localhost:8000`

### "Database not found"
- Run install.php to create database
- Check MySQL is running

### "CORS error"
- API files have CORS headers
- Check browser console for details

### "401 Unauthorized"
- Token expired or invalid
- Login again to get new token

## Next Steps

To fully integrate all features with the API:

1. **Update other pages** to use API:
   - Register page
   - Company pages
   - Passenger pages

2. **Create API service layer**:
   ```javascript
   // js/api-service.js
   class ApiService {
       static async getFlights() { ... }
       static async createBooking() { ... }
   }
   ```

3. **Add error handling**:
   - Network errors
   - Token expiration
   - Validation errors

4. **Add loading states**:
   - Show spinners during API calls
   - Disable buttons while processing

Would you like me to create these additional integrations?
