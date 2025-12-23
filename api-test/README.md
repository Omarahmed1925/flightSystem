# API Testing Documentation

This directory contains all API documentation and testing resources for the Flight System API.

## Files

- **API_DOCUMENTATION.md** - Complete API documentation in Markdown format
- **swagger.json** - OpenAPI 3.0 specification file for Swagger UI
- **api-docs.html** - Interactive Swagger UI HTML file
- **test-examples.md** - Example API requests and responses
- **postman-collection.json** - Postman collection for easy API testing

## Quick Start

### Option 1: View in Browser (Swagger UI)
1. Start your PHP server: `php -S localhost:8000`
2. Open `http://localhost:8000/api-docs.html` in your browser
3. You'll see an interactive Swagger UI where you can test all endpoints

### Option 2: Use Postman
1. Import `postman-collection.json` into Postman
2. All endpoints will be available for testing
3. Set up environment variables for base URL and token

### Option 3: Use cURL
See `test-examples.md` for cURL command examples

## Base URL
```
http://localhost:8000/api
```

## Authentication
Most endpoints require a Bearer token. Get your token by logging in via `/auth/login.php`, then include it in the Authorization header:
```
Authorization: Bearer <your_token>
```

## Testing Workflow

1. **Register/Login** - Get authentication token
2. **Set Token** - Use the token in Authorization header for protected endpoints
3. **Test Endpoints** - Use Swagger UI or Postman to test all endpoints
4. **Check Responses** - Verify status codes and response data

## Endpoints Overview

- **Authentication**: Login, Register
- **Flights**: Create, Get, Update Status, Delete
- **Bookings**: Create, Get, Accept, Cancel
- **Messages**: Send, Get, Mark as Read

For detailed documentation, see `API_DOCUMENTATION.md`.







