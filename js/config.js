/**
 * Application Configuration
 */

const AppConfig = {
    // Set to 'api' to use backend API, or 'localStorage' for local storage
    mode: 'api', // Change this to 'localStorage' to use local storage
    
    // API Configuration
    api: {
        baseUrl: 'http://localhost:8000/api',
        endpoints: {
            login: '/auth/login.php',
            register: '/auth/register.php',
            getFlights: '/flights/get_flights.php',
            createFlight: '/flights/create_flight.php',
            deleteFlight: '/flights/delete_flight.php',
            updateFlightStatus: '/flights/update_status.php',
            createBooking: '/bookings/create_booking.php',
            getBookings: '/bookings/get_bookings.php',
            cancelBooking: '/bookings/cancel_booking.php',
            acceptBooking: '/bookings/accept_booking.php',
            getMessages: '/messages/get_messages.php',
            sendMessage: '/messages/send_message.php',
            sendMessage: '/messages/send_message.php',
            getMessages: '/messages/get_messages.php',
            markMessageRead: '/messages/mark_read.php'
        }
    },
    
    // Helper function to get full API URL
    getApiUrl(endpoint) {
        return this.api.baseUrl + this.api.endpoints[endpoint];
    },
    
    // Helper function to get auth headers
    getAuthHeaders() {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
        };
    }
};

// Make it globally available
window.AppConfig = AppConfig;
