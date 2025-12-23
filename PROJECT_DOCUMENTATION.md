# SkyWing Flight Management System - Project Documentation

## Project Overview
SkyWing is a comprehensive flight management system that allows airlines (companies) to manage their flights and passengers to book and track their travel. The system features a modern web interface with dual user types, real-time messaging, and complete flight lifecycle management.

## Technology Stack
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: PHP with REST API architecture
- **Database**: MySQL
- **Authentication**: JWT Token-based authentication
- **Styling**: Custom CSS with responsive design and dark/light themes

## Project Structure

### Root Files

#### `index.html`
**Purpose**: Landing page and main entry point
**Contents**: 
- Hero section with flight booking search
- Company registration/login links
- Responsive navigation
- Theme toggle functionality
- Beautiful sky background with animated clouds

#### `install.php`
**Purpose**: Database setup and installation script
**Contents**:
- Creates database tables from schema
- Sets up initial configuration
- Handles database connection setup
- One-time installation process

#### `view-db.php`
**Purpose**: Database viewer for development/debugging
**Contents**:
- Displays all database tables and their contents
- Useful for development and troubleshooting
- Should be removed in production

---

## Directory Structure

### `/api/` - Backend API Endpoints

#### `/api/auth/`
Authentication and user management endpoints

**`login.php`**
- Handles user login for both passengers and companies
- Validates credentials against database
- Returns JWT token and user data
- Implements rate limiting and security measures

**`register.php`**
- User registration for passengers and companies
- Validates input data and checks for duplicates
- Creates new user accounts in database
- Returns success/error responses

**`update_profile.php`**
- Updates user profile information
- Handles both passenger and company profile updates
- Validates authentication tokens
- Updates database with new profile data

#### `/api/flights/`
Flight management endpoints

**`get_flights.php`**
- Retrieves flights based on user type and filters
- Companies see only their flights
- Passengers see all available flights
- Supports filtering by status, date, company

**`create_flight.php`**
- Creates new flights (company users only)
- Validates flight data and itinerary
- Stores flight information in database
- Returns flight ID and confirmation

**`update_status.php`**
- Updates flight status (active, cancelled, completed)
- Company-only endpoint with authentication
- Validates ownership before allowing updates
- Notifies affected passengers

**`delete_flight.php`**
- Soft deletes flights (sets status to cancelled)
- Company-only with ownership validation
- Handles booking cancellations automatically
- Maintains data integrity

#### `/api/bookings/`
Booking management endpoints

**`get_bookings.php`**
- Retrieves passenger bookings
- User-specific data isolation
- Returns booking history and status
- Includes flight and company information

**`create_booking.php`**
- Creates new flight bookings for passengers
- Validates seat availability and user balance
- Processes payment and updates records
- Returns booking confirmation

**`cancel_booking.php`**
- Cancels existing bookings
- Processes refunds and updates availability
- User-specific with authentication
- Maintains booking history

#### `/api/messages/`
Messaging system endpoints

**`get_messages.php`**
- Retrieves messages for authenticated users
- Supports sent/received message filtering
- Returns unread message counts
- User-specific data isolation

**`send_message.php`**
- Sends messages between users
- Validates recipients and content
- Stores messages in database
- Returns delivery confirmation

---

### `/pages/` - Frontend HTML Pages

#### Authentication Pages

**`login.html`**
- User login interface
- Supports both passenger and company login
- Form validation and error handling
- Responsive design with theme support

**`register.html`**
- User registration interface
- Separate forms for passengers and companies
- Real-time validation and feedback
- Terms and conditions acceptance

#### Passenger Pages

**`passenger-home.html`**
- Main passenger dashboard with tabbed interface
- Dashboard: Past, current, and upcoming flights
- Search: Advanced flight search with filters
- Home: Browse all available flights
- Profile: View and edit profile information
- Integrated messaging and notifications

**`passenger-edit.html`**
- Profile editing interface for passengers
- Form validation and confirmation dialogs
- Save/cancel functionality with navigation
- Updates localStorage and database

**`passenger-profile.html`**
- Detailed profile view (legacy/alternative view)
- Display-only profile information
- Account balance and membership details
- Photo and document upload status

**`passenger-messages.html`**
- Messaging interface for passengers
- Send/receive messages with companies
- Message history and unread indicators
- Real-time message updates

#### Company Pages

**`company-home.html`**
- Company dashboard and flight management
- View all company flights with status
- Quick actions for flight management
- Navigation to other company features

**`company-profile.html`**
- Company profile management
- Edit company information and settings
- Business details and contact information
- Account management features

**`company-edit.html`**
- Company profile editing interface
- Business information updates
- Username and contact details
- Validation and confirmation system

**`add-flight.html`**
- Flight creation interface for companies
- Multi-step flight setup wizard
- Itinerary management and pricing
- Schedule and capacity settings

#### Shared Pages

**`flight-info.html`**
- Detailed flight information display
- Booking interface for passengers
- Flight details, schedule, and pricing
- Company information and policies

**`flight-details.html`**
- Company view of flight details
- Passenger list and booking management
- Flight status and schedule updates
- Revenue and capacity analytics

---

### `/js/` - JavaScript Files

#### Core System Files

**`scripts.js`**
- Global utilities and theme management
- Common functions used across pages
- Theme toggle functionality
- Utility functions for data formatting

**`config.js`**
- API configuration and URL management
- Environment-specific settings
- API endpoint definitions
- Configuration constants

**`router.js`**
- Client-side routing system
- URL path management
- Navigation helpers
- Route definitions for all pages

**`translations.js`**
- Multi-language support system
- English/Arabic translation management
- Dynamic language switching
- RTL/LTR text direction handling

#### Authentication & Validation

**`auth-api.js`**
- Authentication API wrapper functions
- Token management and validation
- Login/logout functionality
- Session management

**`login.js`**
- Login page functionality
- Form validation and submission
- Error handling and user feedback
- Redirect logic after authentication

**`register.js`**
- Registration page functionality
- Multi-step registration process
- Form validation and error handling
- User type selection and processing

**`form-validation.js`**
- Universal form validation system
- Real-time field validation
- Error message display
- Input sanitization and formatting

#### User Interface Components

**`confirmation-modal.js`**
- Reusable confirmation dialog system
- Success, warning, and error modals
- Promise-based modal interactions
- Customizable modal content and actions

**`alerts.js`**
- Toast notification system
- Success, error, and info alerts
- Auto-dismiss functionality
- Queue management for multiple alerts

#### Page-Specific Files

**`passenger-home.js`**
- Passenger dashboard functionality
- Tab management and navigation
- Flight data loading and display
- Search functionality and filters
- Profile management and messaging integration

**`passenger-edit.js`**
- Passenger profile editing logic
- Form handling and validation
- API integration for profile updates
- Navigation and confirmation handling

**`passenger-profile.js`**
- Profile display and management
- Data loading and formatting
- Edit button functionality
- Account information display

**`passenger-messages.js`**
- Messaging interface functionality
- Message sending and receiving
- Real-time updates and notifications
- Message history management

**`company-home.js`**
- Company dashboard functionality
- Flight management interface
- Data loading and display
- Navigation and action handling

**`company-profile.js`**
- Company profile management
- Business information display
- Edit functionality and validation
- Account settings management

**`company-edit.js`**
- Company profile editing logic
- Business information updates
- Form validation and submission
- Navigation and confirmation handling

**`flight-info.js`**
- Flight information display
- Booking interface for passengers
- Flight details and scheduling
- Company information integration

**`add-flight.js`**
- Flight creation functionality
- Multi-step form management
- Itinerary building and validation
- Schedule and pricing setup

---

### `/css/` - Stylesheets

**`styles.css`**
- Main stylesheet with global styles
- Theme system (light/dark mode)
- Responsive design breakpoints
- Component styles and utilities
- Sky background and animations

**`dashboard.css`**
- Dashboard-specific styles
- Flight cards and data displays
- Tab interface styling
- User interface components

**`auth.css`**
- Authentication page styles
- Login and registration forms
- Error states and validation
- Responsive form layouts

**`rtl.css`**
- Right-to-left language support
- Arabic text styling
- Directional layout adjustments
- RTL-specific component styles

**`alerts.css`**
- Alert and notification styles
- Toast message styling
- Success, error, and warning states
- Animation and positioning

**`tabs.css`**
- Tab interface styling
- Active/inactive tab states
- Tab content area styling
- Responsive tab behavior

**`company-messages.css`**
- Company messaging interface styles
- Message display and formatting
- Conversation layout and styling
- Message status indicators

**`flight-details.css`**
- Flight details page styling
- Passenger list display
- Flight information layout
- Action button styling

**`flight-info.css`**
- Flight information page styles
- Booking interface styling
- Flight details display
- Responsive layout adjustments

**`passenger-profile.css`**
- Passenger profile page styles
- Profile information display
- Edit form styling
- Account information layout

---

### `/database/` - Database Files

**`schema.sql`**
- Complete database schema definition
- Table structures for all entities
- Relationships and constraints
- Initial data and indexes
- Used by install.php for setup

---

### `/config/` - Configuration Files

**`database.php`**
- Database connection configuration
- Connection parameters and settings
- Error handling and connection management
- Environment-specific database settings

---

### `/includes/` - PHP Include Files

**`header.php`**
- Common HTML header elements
- Meta tags and CSS includes
- Navigation components
- Theme and language setup

**`footer.php`**
- Common HTML footer elements
- JavaScript includes
- Footer content and links
- Analytics and tracking code

---

### `/assets/` - Static Assets

#### `/assets/images/`
**`cursor-pointer.svg`**
- Custom cursor icon for interactive elements
- SVG format for scalability
- Used in CSS for custom cursor styling

**`cursor-text.svg`**
- Custom cursor icon for text input fields
- SVG format for scalability
- Used in form inputs and text areas

---

## Key Features

### 1. **Dual User System**
- **Passengers**: Book flights, manage bookings, send messages
- **Companies**: Create flights, manage bookings, communicate with passengers

### 2. **Authentication & Security**
- JWT token-based authentication
- User-specific data isolation
- Secure API endpoints with validation
- Session management and logout

### 3. **Flight Management**
- Complete flight lifecycle (create, update, cancel)
- Real-time availability tracking
- Advanced search and filtering
- Status management and notifications

### 4. **Booking System**
- Seat availability checking
- Payment processing simulation
- Booking history and status tracking
- Cancellation and refund handling

### 5. **Messaging System**
- User-to-user messaging
- Unread message indicators
- Message history and management
- Real-time notifications

### 6. **Multi-language Support**
- English and Arabic languages
- RTL text direction support
- Dynamic language switching
- Localized content and formatting

### 7. **Theme System**
- Light and dark mode themes
- Consistent color schemes
- User preference persistence
- Smooth theme transitions

### 8. **Responsive Design**
- Mobile-first approach
- Tablet and desktop optimization
- Flexible layouts and components
- Touch-friendly interfaces

## Data Flow

1. **User Authentication**: Login → JWT Token → API Access
2. **Flight Search**: Search Form → API Query → Results Display
3. **Booking Process**: Flight Selection → Booking API → Confirmation
4. **Profile Management**: Edit Form → Validation → API Update → UI Refresh
5. **Messaging**: Compose → Send API → Real-time Updates → Notifications

## Security Measures

- JWT token validation on all API endpoints
- User-specific data filtering
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- Rate limiting on authentication endpoints

## Installation & Setup

1. Run `install.php` to create database tables
2. Configure database connection in `config/database.php`
3. Set up web server to serve from project root
4. Access `index.html` to start using the system

This documentation provides a comprehensive overview of the SkyWing flight management system architecture and functionality.