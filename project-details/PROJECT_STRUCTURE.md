# SkyWing Flight Booking System - Project Structure & Database

## 🗄️ Database Information

### Database Type
- **MySQL** (via PDO MySQL extension)
- **Version:** MySQL 5.7+ compatible
- **Database Name:** `skywing_db`
- **Character Set:** UTF-8 (utf8mb4)
- **Collation:** utf8mb4_unicode_ci

### Database Connection
- **Host:** localhost
- **Username:** root
- **Password:** (empty by default)
- **Configuration File:** `config/database.php`

### Database Tables (8 tables)

1. **users** - Main user table (companies & passengers)
   - Stores: email, password (hashed), name, tel, user_type, account_balance
   - Links to: companies, passengers tables

2. **companies** - Company-specific information
   - Stores: bio, address, location, username, logo
   - Links to: users table

3. **passengers** - Passenger-specific information
   - Stores: photo, passport_img
   - Links to: users table

4. **flights** - Flight information
   - Stores: flight_name, flight_code, fees, max_passengers, departure/arrival dates & times
   - Links to: companies (via company_id)

5. **flight_itinerary** - Flight route stops
   - Stores: city, stop_order
   - Links to: flights table

6. **bookings** - Flight bookings
   - Stores: booking_status, payment_status, amount_paid
   - Links to: users (passenger), flights

7. **messages** - Messages between users
   - Stores: sender_id, receiver_id, subject, message, is_read
   - Links to: users table

8. **sessions** - User session tokens
   - Stores: session_token, expires_at
   - Links to: users table

---

## 📁 Project Structure

```
flightSystem/
│
├── 📂 api/                          # Backend API Endpoints
│   ├── 📂 auth/                     # Authentication APIs
│   │   ├── login.php                # User login endpoint
│   │   └── register.php            # User registration endpoint
│   │
│   ├── 📂 flights/                  # Flight Management APIs
│   │   ├── create_flight.php       # Create new flight (Company only)
│   │   ├── delete_flight.php       # Delete flight & refund (Company)
│   │   └── get_flights.php         # Get flights list (with filters)
│   │
│   ├── 📂 bookings/                # Booking Management APIs
│   │   ├── create_booking.php      # Book a flight (Passenger)
│   │   ├── cancel_booking.php     # Cancel booking & refund (Passenger)
│   │   └── get_bookings.php       # Get user bookings
│   │
│   └── 📂 middleware/               # API Middleware
│       └── auth.php                # Authentication & authorization middleware
│
├── 📂 assets/                      # Static Assets
│   └── 📂 images/                  # Image files
│       ├── plane.svg               # Airplane icon
│       ├── cursor.svg              # Custom cursor
│       └── flag-*.svg              # Country flags (USA, UK, France, etc.)
│
├── 📂 config/                       # Configuration Files
│   └── database.php                # Database connection configuration
│
├── 📂 css/                          # Stylesheets
│   ├── styles.css                  # Main styles & animations
│   ├── auth.css                    # Authentication pages styling
│   ├── dashboard.css               # Dashboard pages styling
│   ├── alerts.css                  # Alert dialog styling
│   ├── tabs.css                    # Tab navigation styling
│   └── rtl.css                     # Right-to-left (Arabic) layout
│
├── 📂 database/                     # Database Files
│   ├── schema.sql                  # Main database schema
│   ├── schema_improved.sql         # Enhanced schema (with improvements)
│   └── 📂 migrations/              # Database migration scripts
│       └── add_improvements.sql   # Migration for improvements
│
├── 📂 includes/                     # PHP Includes
│   ├── header.php                  # Reusable header component
│   └── footer.php                  # Reusable footer component
│
├── 📂 js/                           # JavaScript Files
│   ├── scripts.js                  # Main scripts (loading, cursor, theme)
│   ├── router.js                   # Client-side routing
│   ├── auth.js                     # Authentication (localStorage mode)
│   ├── auth-api.js                 # Authentication (API mode)
│   ├── dashboard.js                # Dashboard common functions
│   ├── alerts.js                   # Custom alert system
│   ├── translations.js             # Language translation system
│   └── config.js                  # Application configuration
│
├── 📂 pages/                        # HTML Pages
│   ├── login.html                  # Login page
│   ├── register.html               # Registration page (step 1)
│   ├── register-company.html      # Company registration (step 2)
│   ├── register-passenger.html    # Passenger registration (step 2)
│   │
│   ├── company-home.html           # Company dashboard
│   ├── company-profile.html       # Company profile & edit
│   ├── company-messages.html      # Company messages
│   │
│   ├── passenger-home.html         # Passenger dashboard (with tabs)
│   ├── passenger-profile.html     # Passenger profile & edit
│   │
│   ├── add-flight.html             # Add new flight (Company)
│   ├── flight-details.html         # Flight details (Company view)
│   └── flight-info.html            # Flight info & booking (Passenger view)
│
├── 📄 index.html                    # Landing page (HTML version)
├── 📄 index.php                     # Landing page (PHP version)
│
├── 📄 install.php                  # Database installation script
├── 📄 view-db.php                  # Database viewer (view all data)
├── 📄 check-pdo.php                # PDO MySQL diagnostic tool
├── 📄 info.php                     # PHP configuration info
│
├── 📄 enable_pdo.bat               # Enable PDO MySQL (Windows batch)
├── 📄 enable-pdo.ps1               # Enable PDO MySQL (PowerShell)
├── 📄 restart-server.bat           # Restart PHP server
│
└── 📄 *.md                          # Documentation files
    ├── README_BACKEND.md           # Backend setup guide
    ├── API_INTEGRATION_GUIDE.md    # API integration guide
    ├── POSTMAN_API_TESTING.md      # Postman API testing guide
    ├── SCHEMA_ANALYSIS.md          # Database schema analysis
    └── PROJECT_STRUCTURE.md        # This file
```

---

## 🏗️ Architecture Overview

### Frontend (Client-Side)
- **Technology:** Pure HTML5, CSS3, JavaScript (ES6+)
- **No Frameworks:** Vanilla JavaScript only
- **Routing:** Custom client-side router (`js/router.js`)
- **State Management:** 
  - API Mode: Backend database via API
  - localStorage Mode: Browser localStorage (legacy)

### Backend (Server-Side)
- **Technology:** PHP 7.4+ (PDO MySQL)
- **API Style:** RESTful JSON API
- **Authentication:** Session tokens (stored in `sessions` table)
- **Database:** MySQL via PDO

### Data Flow

```
User Action (Frontend)
    ↓
JavaScript (auth-api.js / dashboard.js)
    ↓
Fetch API Request
    ↓
PHP API Endpoint (api/*.php)
    ↓
Middleware (auth.php) - Verify token
    ↓
Database Connection (config/database.php)
    ↓
MySQL Database (skywing_db)
    ↓
Response JSON
    ↓
Frontend Update
```

---

## 🔑 Key Features

### Authentication System
- **Login:** Email + Password → Session Token
- **Registration:** Multi-step (basic info → company/passenger details)
- **Session Management:** 24-hour token expiry
- **Password Security:** bcrypt hashing

### User Types
1. **Company** - Can create/manage flights
2. **Passenger** - Can book flights

### Flight Management
- Create flights with itinerary (multiple cities)
- Set fees, max passengers, dates/times
- Track registered & pending passengers
- Cancel flights with automatic refunds

### Booking System
- Book flights (deducts from account balance)
- View bookings (current, completed, cancelled)
- Cancel bookings with refunds
- Payment status tracking

### Additional Features
- Dark/Light mode toggle
- Arabic language support (RTL)
- Custom alert dialogs
- Responsive design
- Loading animations
- Custom cursor

---

## 🚀 How to Run

1. **Start MySQL Server**
   ```bash
   # Via XAMPP/WAMP or MySQL service
   ```

2. **Start PHP Server**
   ```bash
   php -S localhost:8000
   ```

3. **Install Database**
   - Visit: `http://localhost:8000/install.php`
   - Click "Install Database"

4. **View Database**
   - Visit: `http://localhost:8000/view-db.php`

5. **Access Application**
   - Landing: `http://localhost:8000/index.html`
   - Login: `http://localhost:8000/pages/login.html`

---

## 📊 Database Schema Relationships

```
users (1) ──┬── (1) companies
            │
            └── (1) passengers
            │
            ├── (1) sessions
            │
            ├── (many) flights (as company_id)
            │
            └── (many) bookings (as passenger_id)
            │
            ├── (many) messages (as sender_id)
            │
            └── (many) messages (as receiver_id)

flights (1) ── (many) flight_itinerary
flights (1) ── (many) bookings
```

---

## 🔧 Configuration Files

### `config/database.php`
```php
- Database connection settings
- PDO MySQL connection
- Error handling
```

### `js/config.js`
```javascript
- API base URL
- Endpoint paths
- Authentication headers
```

---

## 📝 Important Notes

1. **Database:** MySQL (not SQLite, not PostgreSQL)
2. **No ORM:** Direct PDO queries
3. **No Framework:** Pure PHP, HTML, CSS, JS
4. **Session Tokens:** Stored in database (not cookies)
5. **Password Hashing:** bcrypt (via PHP password_hash)
6. **CORS:** Enabled for all origins (development)

---

## 🎯 Quick Reference

- **Database Name:** `skywing_db`
- **Default Port:** 8000
- **API Base URL:** `http://localhost:8000/api`
- **Test Accounts:**
  - Company: `company@test.com` / `123456`
  - Passenger: `passenger@test.com` / `123456`

---

This structure follows a clean separation of concerns:
- **Frontend:** HTML/CSS/JS in `pages/` and `js/`
- **Backend:** PHP APIs in `api/`
- **Database:** MySQL schema in `database/`
- **Config:** Settings in `config/`
- **Assets:** Images in `assets/`

