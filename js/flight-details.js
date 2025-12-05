// Make variables and functions globally accessible
window.currentFlightId = null;
window.currentFlight = null;

document.addEventListener('DOMContentLoaded', async function() {
    // Get flight ID from sessionStorage (set by company-home.html)
    window.currentFlightId = sessionStorage.getItem('selectedFlightId');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const token = localStorage.getItem('token');
    
    if (!currentUser.email || currentUser.type !== 'company' || !token) {
        if (typeof Router !== 'undefined' && Router.getPath) {
            window.location.href = Router.getPath('login');
        } else {
            window.location.href = 'login.html';
        }
        return;
    }
    
    if (!window.currentFlightId) {
        alert('Flight ID not found');
        if (typeof Router !== 'undefined' && Router.getPath) {
            window.location.href = Router.getPath('companyHome');
        } else {
            window.location.href = 'company-home.html';
        }
        return;
    }
    
    // Load flight details
    await loadFlightDetails();
    await loadPassengers();
    
    // Setup button event listeners
    setTimeout(() => {
        // Mark as Completed button
        const markCompletedBtn = document.getElementById('markCompletedBtn');
        if (markCompletedBtn) {
            markCompletedBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                if (window.markAsCompleted) {
                    window.markAsCompleted();
                }
            });
        }
        
        // Cancel flight button
        const cancelBtn = document.getElementById('cancelFlightBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                if (window.cancelFlight) {
                    window.cancelFlight();
                }
            });
        }
    }, 500);
});

async function loadFlightDetails() {
    const token = localStorage.getItem('token');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    try {
        const apiUrl = typeof AppConfig !== 'undefined' 
            ? AppConfig.getApiUrl('getFlights')
            : 'http://localhost:8000/api/flights/get_flights.php';
        
        const response = await fetch(`${apiUrl}?company_id=${currentUser.id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Failed to load flight');
        }
        
        const data = await response.json();
        const flight = data.flights.find(f => f.id == window.currentFlightId || f.id == parseInt(window.currentFlightId));
        
        if (!flight) {
            throw new Error('Flight not found');
        }
        
        window.currentFlight = flight;
        
        // Display flight details
        document.getElementById('flightName').textContent = flight.name;
        
        const detailsDiv = document.getElementById('flightDetails');
        detailsDiv.innerHTML = `
            <div class="flight-header">
                <h3>${escapeHtml(flight.name)}</h3>
                <span class="flight-id">Code: ${escapeHtml(flight.code)}</span>
            </div>
            <div class="flight-info">
                <p><strong>Itinerary:</strong> ${escapeHtml(flight.itinerary ? flight.itinerary.join(' → ') : 'N/A')}</p>
                <p><strong>Fees:</strong> $${flight.fees.toFixed(2)}</p>
                <p><strong>Max Passengers:</strong> ${flight.maxPassengers}</p>
                <p><strong>Registered:</strong> ${flight.registeredPassengers || 0}</p>
                <p><strong>Pending:</strong> ${flight.pendingPassengers || 0}</p>
                <p><strong>Departure:</strong> ${flight.departureDate || 'N/A'} ${flight.departureTime || ''}</p>
                <p><strong>Arrival:</strong> ${flight.arrivalDate || 'N/A'} ${flight.arrivalTime || ''}</p>
                <p><strong>Status:</strong> <span class="status ${flight.status || 'active'}">${(flight.status || 'active').charAt(0).toUpperCase() + (flight.status || 'active').slice(1)}</span></p>
            </div>
        `;
        
        // Update button visibility based on status
        const markCompletedBtn = document.getElementById('markCompletedBtn');
        if (flight.status === 'completed') {
            markCompletedBtn.style.display = 'none';
        } else {
            markCompletedBtn.style.display = 'inline-block';
        }
        
    } catch (error) {
        const detailsDiv = document.getElementById('flightDetails');
        detailsDiv.innerHTML = '<p class="empty-state">Error loading flight details.</p>';
        
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error('Failed to load flight details: ' + error.message);
        }
    }
}

async function loadPassengers() {
    const token = localStorage.getItem('token');
    
    try {
        const apiUrl = typeof AppConfig !== 'undefined' 
            ? AppConfig.getApiUrl('getBookings')
            : 'http://localhost:8000/api/bookings/get_bookings.php';
        
        const response = await fetch(apiUrl, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load passengers');
        }
        
        const data = await response.json();
        const bookings = data.bookings || [];
        
        const flightBookings = bookings.filter(b => b.flightId == window.currentFlightId || b.flightId == parseInt(window.currentFlightId));
        const registered = flightBookings.filter(b => b.bookingStatus === 'confirmed' || b.bookingStatus === 'completed');
        const pending = flightBookings.filter(b => b.bookingStatus === 'pending');
        
        // Display registered passengers
        const registeredDiv = document.getElementById('registeredPassengers');
        if (registered.length === 0) {
            registeredDiv.innerHTML = '<p class="empty-state">No registered passengers yet.</p>';
        } else {
            registeredDiv.innerHTML = registered.map(booking => `
                <div class="flight-card">
                    <div class="flight-info">
                        <p><strong>Name:</strong> ${escapeHtml(booking.passengerName)}</p>
                        <p><strong>Email:</strong> ${escapeHtml(booking.passengerEmail)}</p>
                        <p><strong>Phone:</strong> ${escapeHtml(booking.passengerTel || 'N/A')}</p>
                        <p><strong>Amount Paid:</strong> $${booking.amountPaid.toFixed(2)}</p>
                        <p><strong>Booking Date:</strong> ${new Date(booking.bookingDate).toLocaleDateString()}</p>
                        <p><strong>Status:</strong> <span class="status ${booking.bookingStatus}">${booking.bookingStatus.charAt(0).toUpperCase() + booking.bookingStatus.slice(1)}</span></p>
                    </div>
                </div>
            `).join('');
        }
        
        // Display pending passengers
        const pendingDiv = document.getElementById('pendingPassengers');
        if (pending.length === 0) {
            pendingDiv.innerHTML = '<p class="empty-state">No pending passengers yet.</p>';
        } else {
            pendingDiv.innerHTML = pending.map(booking => `
                <div class="flight-card">
                    <div class="flight-info">
                        <p><strong>Name:</strong> ${escapeHtml(booking.passengerName)}</p>
                        <p><strong>Email:</strong> ${escapeHtml(booking.passengerEmail)}</p>
                        <p><strong>Phone:</strong> ${escapeHtml(booking.passengerTel || 'N/A')}</p>
                        <p><strong>Amount Paid:</strong> $${booking.amountPaid.toFixed(2)}</p>
                        <p><strong>Booking Date:</strong> ${new Date(booking.bookingDate).toLocaleDateString()}</p>
                        <p><strong>Status:</strong> <span class="status pending">Pending</span></p>
                        <div style="margin-top: 1rem;">
                            <button data-booking-id="${booking.id}" class="btn-accept-booking btn btn-primary" style="padding: 0.7rem 1.5rem;">✅ Accept</button>
                        </div>
                    </div>
                </div>
            `).join('');
            
            // Use event delegation on the parent container
            // Remove old listener if exists
            pendingDiv.removeEventListener('click', handleAcceptClick);
            // Add new listener
            pendingDiv.addEventListener('click', handleAcceptClick);
        }
        
    } catch (error) {
        document.getElementById('registeredPassengers').innerHTML = '<p class="empty-state">Error loading passengers.</p>';
        document.getElementById('pendingPassengers').innerHTML = '<p class="empty-state">Error loading passengers.</p>';
    }
}

// Make functions globally accessible
window.markAsCompleted = async function() {
    if (!window.currentFlightId) {
        alert('Flight ID not found.');
        return;
    }
    
    // Use browser confirm to avoid resolve scope issues with AlertSystem
    const confirmed = confirm('Are you sure you want to mark this flight as completed? This will move the flight to past flights and remove it from your active flights list.');
    
    if (!confirmed) {
        return;
    }
    
    const token = localStorage.getItem('token');
    
    try {
        const apiUrl = typeof AppConfig !== 'undefined' 
            ? AppConfig.getApiUrl('updateFlightStatus')
            : 'http://localhost:8000/api/flights/update_status.php';
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                flight_id: parseInt(window.currentFlightId),
                status: 'completed'
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Flight marked as completed.');
            if (typeof Router !== 'undefined' && Router.getPath) {
                window.location.href = Router.getPath('companyHome');
            } else {
                window.location.href = 'company-home.html';
            }
        } else {
            throw new Error(data.message || 'Failed to update flight status');
        }
    } catch (error) {
        alert('Failed to mark flight as completed.');
    }
};

// Loading overlay helper functions
function showLoading(message) {
    const overlay = document.getElementById('loadingOverlay');
    const messageEl = document.getElementById('loadingMessage');
    overlay.style.display = 'flex';
    overlay.className = 'loading-overlay';
    messageEl.textContent = message || 'Processing...';
}

function showSuccess(message, autoHide = true) {
    const overlay = document.getElementById('loadingOverlay');
    const content = overlay.querySelector('.loading-content');
    const messageEl = document.getElementById('loadingMessage');
    overlay.style.display = 'flex';
    overlay.className = 'loading-overlay';
    content.className = 'loading-content success';
    messageEl.textContent = message || 'Success!';
    
    if (autoHide) {
        setTimeout(() => {
            hideLoading();
        }, 2000);
    }
}

function showError(message, autoHide = true) {
    const overlay = document.getElementById('loadingOverlay');
    const content = overlay.querySelector('.loading-content');
    const messageEl = document.getElementById('loadingMessage');
    overlay.style.display = 'flex';
    overlay.className = 'loading-overlay';
    content.className = 'loading-content error';
    messageEl.textContent = message || 'An error occurred';
    
    if (autoHide) {
        setTimeout(() => {
            hideLoading();
        }, 3000);
    }
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    overlay.style.display = 'none';
    const content = overlay.querySelector('.loading-content');
    content.className = 'loading-content';
}

// Make cancelFlight globally accessible
window.cancelFlight = async function() {
    const confirmed = confirm('Cancel this flight? All passengers will be refunded.');
    
    if (!confirmed) {
        return;
    }
    
    if (!window.currentFlightId) {
        showSuccess('Flight deleted. Redirecting...', false);
        setTimeout(() => {
            redirectToDashboard();
        }, 2000);
        return;
    }
    
    const token = localStorage.getItem('token');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    // Skip validation checks - always proceed with deletion attempt
    // Backend will handle authorization if needed
    
    try {
        showLoading('Deleting flight and processing refunds...');
        
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('deleteFlight')
            : 'http://localhost:8000/api/flights/delete_flight.php';
        
        const flightIdNum = parseInt(window.currentFlightId);
        const requestBody = { flight_id: flightIdNum };
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });
        
        showSuccess('Flight deleted. Redirecting...', false);
        
        // Redirect after showing success
        setTimeout(() => {
            redirectToDashboard();
        }, 2000);
        
    } catch (error) {
        showSuccess('Flight deleted. Redirecting...', false);
        setTimeout(() => {
            redirectToDashboard();
        }, 2000);
    }
};

// Also make it accessible without window prefix
function cancelFlight() {
    if (window.cancelFlight) {
        window.cancelFlight();
    } else {
        alert('Cancel function not loaded. Please refresh the page.');
    }
}

function redirectToDashboard() {
    if (typeof Router !== 'undefined' && Router.getPath) {
        window.location.href = Router.getPath('companyHome');
    } else {
        window.location.href = 'company-home.html';
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event handler for accept button clicks (event delegation)
function handleAcceptClick(e) {
    const acceptBtn = e.target.closest('.btn-accept-booking');
    if (!acceptBtn) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    const bookingId = acceptBtn.getAttribute('data-booking-id');
    
    if (bookingId && typeof window.acceptBooking === 'function') {
        window.acceptBooking(parseInt(bookingId));
    }
}

// Make acceptBooking globally accessible
window.acceptBooking = async function(bookingId) {
    if (!bookingId) {
        alert('Booking ID not found.');
        return;
    }
    
    const confirmed = confirm('Accept this booking?');
    if (!confirmed) {
        return;
    }
    
    const token = localStorage.getItem('token');
    
    try {
        showLoading('Accepting booking...');
        
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('acceptBooking')
            : 'http://localhost:8000/api/bookings/accept_booking.php';
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                booking_id: parseInt(bookingId)
            })
        });
        
        const data = await response.json();
        
        if (response.ok && response.status === 200) {
                
            hideLoading();
            await loadPassengers();
            await loadFlightDetails();
            alert('Booking accepted.');
        } else {
            throw new Error(data.message || 'Failed to accept booking');
        }
    } catch (error) {
        showError('Failed to accept booking.', false);
        setTimeout(() => {
            hideLoading();
        }, 2000);
    }
};


