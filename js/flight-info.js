let currentFlight = null;
let currentUser = null;

document.addEventListener('DOMContentLoaded', async function() {
    const flightId = sessionStorage.getItem('selectedFlightId');
    const token = localStorage.getItem('token');
    currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    if (!currentUser.email || currentUser.type !== 'passenger') {
        window.location.href = Router.getPath('login');
        return;
    }
    
    if (!token) {
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error('Authentication token not found. Please login again.');
        } else {
            alert('Authentication token not found. Please login again.');
        }
        setTimeout(() => {
            window.location.href = Router.getPath('login');
        }, 1500);
        return;
    }
    
    if (!flightId) {
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error('Flight ID not found').then(() => {
                window.location.href = Router.getPath('passengerHome');
            });
        } else {
            alert('Flight ID not found');
            window.location.href = Router.getPath('passengerHome');
        }
        return;
    }
    
    try {
        // Fetch flight details from API
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('getFlights')
            : 'http://localhost:8000/api/flights/get_flights.php';
        
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load flight details');
        }
        
        const data = await response.json();
        const flight = data.flights.find(f => f.id == flightId || f.id == parseInt(flightId));
        
        if (!flight) {
            throw new Error('Flight not found');
        }
        
        currentFlight = flight;
        
        // Display flight details
        document.getElementById('flightName').textContent = flight.name;
        
        const detailsDiv = document.getElementById('flightDetails');
        detailsDiv.innerHTML = `
            <div class="flight-header">
                <h3>${escapeHtml(flight.name)}</h3>
                <span class="flight-id">Code: ${escapeHtml(flight.code)}</span>
            </div>
            <div class="flight-info">
                <p><strong>Company:</strong> ${escapeHtml(flight.companyName || 'N/A')}</p>
                <p><strong>Route:</strong> ${escapeHtml(flight.itinerary && flight.itinerary.length > 0 ? flight.itinerary.join(' → ') : 'N/A')}</p>
                <p><strong>Fees:</strong> $${flight.fees.toFixed(2)}</p>
                <p><strong>Available Seats:</strong> ${flight.availableSeats || 0} / ${flight.maxPassengers || 0}</p>
                ${flight.departureDate ? `<p><strong>Departure:</strong> ${flight.departureDate} ${flight.departureTime || ''}</p>` : ''}
                ${flight.arrivalDate ? `<p><strong>Arrival:</strong> ${flight.arrivalDate} ${flight.arrivalTime || ''}</p>` : ''}
                <p><strong>Status:</strong> <span class="status ${flight.status || 'active'}">${(flight.status || 'active').charAt(0).toUpperCase() + (flight.status || 'active').slice(1)}</span></p>
            </div>
        `;
        
    } catch (error) {
        const detailsDiv = document.getElementById('flightDetails');
        detailsDiv.innerHTML = '<p class="empty-state">Error loading flight details.</p>';
        alert('Failed to load flight details.');
    }
});

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.getElementById('bookFlightForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    if (!currentFlight) {
        alert('Flight information not loaded.');
        return;
    }
    
    const paymentMethod = document.getElementById('paymentMethod').value;
    
    if (!paymentMethod) {
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error('Please select a payment method.');
        } else {
            alert('Please select a payment method.');
        }
        return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error('Authentication token not found. Please login again.');
        } else {
            alert('Authentication token not found. Please login again.');
        }
        setTimeout(() => {
            window.location.href = Router.getPath('login');
        }, 1500);
        return;
    }
    
    if (paymentMethod === 'account') {
        try {
            // Create booking via API (no balance check - allow booking regardless of balance)
            const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
                ? AppConfig.getApiUrl('createBooking')
                : 'http://localhost:8000/api/bookings/create_booking.php';
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    flight_id: parseInt(currentFlight.id),
                    payment_method: 'account'
                })
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
                throw new Error(errorData.message || 'Failed to book flight');
            }
            
            const data = await response.json();
            
            // Update current user balance (can be negative)
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            currentUser.account_balance = data.new_balance;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            alert('Booking confirmed.');
            if (typeof Router !== 'undefined' && Router.getPath) {
                window.location.href = Router.getPath('passengerHome');
            } else {
                window.location.href = 'passenger-home.html';
            }
            
        } catch (error) {
            alert('Booking failed.');
        }
    } else {
        alert('Contact company for cash payment.');
    }
});

function messageCompany() {
    if (!currentFlight) {
        alert('Flight information not loaded.');
        return;
    }
    openMessageModal();
}

function openMessageModal() {
    if (!currentFlight) {
        alert('Flight information not loaded.');
        return;
    }
    
    const modal = document.getElementById('messageModal');
    const recipientName = document.getElementById('recipientName');
    const recipientFlight = document.getElementById('recipientFlight');
    const messageSubject = document.getElementById('messageSubject');
    const messageText = document.getElementById('messageText');
    
    if (!modal || !recipientName || !recipientFlight || !messageSubject || !messageText) {
        alert('Message modal not found.');
        return;
    }
    
    // Set recipient info
    recipientName.textContent = currentFlight.companyName || 'Company';
    recipientFlight.textContent = `Flight: ${currentFlight.name} (${currentFlight.code || 'N/A'})`;
    
    // Set default subject
    messageSubject.value = `Regarding Flight ${currentFlight.name}`;
    
    // Clear message text
    messageText.value = '';
    
    // Show modal
    modal.classList.add('show');
    
    // Add event listener to send button
    const sendBtn = document.getElementById('sendMessageBtn');
    if (sendBtn) {
        // Remove all existing event listeners by cloning
        const newBtn = sendBtn.cloneNode(true);
        sendBtn.parentNode.replaceChild(newBtn, sendBtn);
        
        // Add click listener to the new button
        newBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.sendMessage === 'function') {
                window.sendMessage();
            }
        });
    }
    
    // Focus on message textarea
    setTimeout(() => {
        messageText.focus();
    }, 300);
}

function closeMessageModal() {
    const modal = document.getElementById('messageModal');
    modal.classList.remove('show');
}

// Make sendMessage globally accessible
window.sendMessage = async function() {
    if (!currentFlight) {
        alert('Flight information not loaded.');
        closeMessageModal();
        return;
    }
    
    const messageText = document.getElementById('messageText');
    const messageSubject = document.getElementById('messageSubject');
    const sendButton = document.getElementById('sendMessageBtn');
    
    if (!messageText) {
        alert('Message form not found.');
        return;
    }
    
    if (!messageText.value.trim()) {
        alert('Please enter a message.');
        messageText.focus();
        return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please login again.');
        closeMessageModal();
        setTimeout(() => {
            window.location.href = Router.getPath('login');
        }, 1500);
        return;
    }
    
    if (sendButton) {
        sendButton.disabled = true;
        sendButton.textContent = 'Sending...';
    }
    
    try {
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('sendMessage')
            : 'http://localhost:8000/api/messages/send_message.php';
        
        const requestBody = {
            receiver_id: parseInt(currentFlight.companyId),
            flight_id: currentFlight.id ? parseInt(currentFlight.id) : null,
            subject: messageSubject && messageSubject.value.trim() ? messageSubject.value.trim() : null,
            message: messageText.value.trim()
        };
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(errorData.message || 'Failed to send message');
        }
        
        closeMessageModal();
        alert('Message sent.');
        
    } catch (error) {
        if (sendButton) {
            sendButton.disabled = false;
            sendButton.textContent = 'Send Message';
        }
        alert('Failed to send message.');
    }
};

// Also make it accessible without window prefix
function sendMessage() {
    if (window.sendMessage) {
        window.sendMessage();
    }
}

// Close modal when clicking outside
document.getElementById('messageModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeMessageModal();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const modal = document.getElementById('messageModal');
        if (modal.classList.contains('show')) {
            closeMessageModal();
        }
    }
});

// Make messageCompany globally accessible
window.messageCompany = messageCompany;

// Set up send button listener on page load (backup)
document.addEventListener('DOMContentLoaded', function() {
    // Wait a bit for all scripts to load
    setTimeout(() => {
        const sendBtn = document.getElementById('sendMessageBtn');
        if (sendBtn) {
            // Add a direct listener as backup
            sendBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                if (typeof window.sendMessage === 'function') {
                    window.sendMessage();
                }
            });
        }
    }, 500);
});
