// Apply theme immediately to prevent flash
(function() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
})();

// Load company data - check auth first
document.addEventListener('DOMContentLoaded', function() {
    // Wait a bit to ensure localStorage is available
    setTimeout(() => {
        try {
            const token = localStorage.getItem('token');
            const currentUserStr = localStorage.getItem('currentUser');
            
            // Check both token and user data
            if (!token || !currentUserStr || currentUserStr === 'null' || currentUserStr === 'undefined') {
                window.location.href = 'login.html';
                return;
            }
            
            const currentUser = JSON.parse(currentUserStr);
            
            if (!currentUser || !currentUser.email || currentUser.type !== 'company') {
                window.location.href = 'login.html';
                return;
            }
            // Initialize language
            LanguageManager.init();
            updateLanguageButton();
            // User is authenticated, proceed with loading data
            loadCompanyData();
            loadMessageCount();
            
            // Handle hash navigation (e.g., #profile)
            handleHashNavigation();
            
            // Refresh flights when page becomes visible (e.g., returning from add-flight)
            document.addEventListener('visibilitychange', function() {
                if (!document.hidden) {
                    loadCompanyFlights();
                }
            });
            
            // Also refresh on focus (when tab becomes active)
            window.addEventListener('focus', function() {
                loadCompanyFlights();
            });
            
            // Refresh flights periodically (every 30 seconds) to catch new flights
            setInterval(() => {
                loadCompanyFlights();
            }, 30000);
        } catch (error) {
            window.location.href = 'login.html';
        }
    }, 200);
});

function loadCompanyData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    // Display company info
    document.getElementById('companyName').textContent = currentUser.name;
    document.getElementById('companyNameDisplay').textContent = currentUser.name;
    document.getElementById('companyBio').textContent = currentUser.bio || 'No bio provided';
    document.getElementById('accountBalance').textContent = (currentUser.account || 0).toFixed(2);
    
    // Load flights
    loadCompanyFlights();
}

async function loadCompanyFlights() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const token = localStorage.getItem('token');
    const flightsList = document.getElementById('flightsList');
    const flightCount = document.getElementById('flightCount');
    
    if (!token) {
        // Silently redirect to login instead of showing error
        window.location.href = 'login.html';
        return;
    }
    
    try {
        // Show loading
        flightsList.innerHTML = '<p class="empty-state">Loading flights...</p>';
        
        // Get API URL
        const apiUrl = typeof AppConfig !== 'undefined' 
            ? AppConfig.getApiUrl('getFlights')
            : 'http://localhost:8000/api/flights/get_flights.php';
        
        // Add timestamp to prevent caching
        const timestamp = new Date().getTime();
        
        // Fetch flights for this company
        const url = `${apiUrl}?company_id=${currentUser.id}&status=active&_t=${timestamp}`;
        
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load flights');
        }
        
        const data = await response.json();
        const flights = data.flights || [];
        
        flightCount.textContent = flights.length;
        
        if (flights.length === 0) {
            flightsList.innerHTML = '<p class="empty-state">No flights added yet. Click "Add New Flight" to get started.</p>';
            return;
        }
        
        // Display flights
        flightsList.innerHTML = flights.map((flight) => `
            <div class="flight-card" onclick="viewFlightDetails(${flight.id})">
                <div class="flight-header">
                    <h3>${escapeHtml(flight.name)}</h3>
                    <span class="flight-id">Code: ${escapeHtml(flight.code)}</span>
                </div>
                <div class="flight-info">
                    <p><strong>Route:</strong> ${escapeHtml(flight.itinerary ? flight.itinerary.join(' → ') : 'N/A')}</p>
                    <p><strong>Fees:</strong> $${flight.fees.toFixed(2)}</p>
                    <p><strong>Passengers:</strong> ${flight.registeredPassengers || 0} registered, ${flight.pendingPassengers || 0} pending</p>
                    <p><strong>Max Passengers:</strong> ${flight.maxPassengers}</p>
                    <p><strong>Departure:</strong> ${flight.departureDate || 'N/A'} ${flight.departureTime || ''}</p>
                    <p><strong>Status:</strong> <span class="status ${flight.status || 'active'}">${(flight.status || 'active').charAt(0).toUpperCase() + (flight.status || 'active').slice(1)}</span></p>
                </div>
            </div>
        `).join('');
    } catch (error) {
        flightsList.innerHTML = '<p class="empty-state">Error loading flights.</p>';
        flightCount.textContent = '0';
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function viewFlightDetails(flightId) {
    sessionStorage.setItem('selectedFlightId', flightId.toString());
    if (typeof Router !== 'undefined' && Router.getPath) {
        window.location.href = Router.getPath('flightDetails');
    } else {
        window.location.href = 'flight-details.html';
    }
}

async function handleLogout() {
    const token = localStorage.getItem('token');
    
    // Call logout API to invalidate session on server
    if (token) {
        try {
            const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
                ? AppConfig.getApiUrl('logout')
                : 'http://localhost:8000/api/auth/logout.php';
            
            await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
        } catch (error) {
            // Continue with logout even if API call fails
        }
    }
    
    // Clear all user data
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    sessionStorage.clear();
    
    // Clear any cached data
    if ('caches' in window) {
        caches.keys().then(function(names) {
            for (let name of names) {
                caches.delete(name);
            }
        });
    }
    
    window.location.href = Router.getPath('home');
}

function updateLanguageButton() {
    const btn = document.getElementById('languageToggle');
    if (btn) {
        btn.textContent = LanguageManager.currentLang === 'en' ? 'العربية' : 'English';
    }
}

// Override toggle to update button
const originalToggle = LanguageManager.toggleLanguage;
LanguageManager.toggleLanguage = function() {
    originalToggle.call(this);
    updateLanguageButton();
};

// Load unread message count
async function loadMessageCount() {
    const token = localStorage.getItem('token');
    const messageCounter = document.getElementById('messageCounter');
    
    if (!token || !messageCounter) {
        return;
    }
    
    try {
        const apiUrl = typeof AppConfig !== 'undefined' 
            ? AppConfig.getApiUrl('getMessages')
            : 'http://localhost:8000/api/messages/get_messages.php';
        
        // Add timestamp to prevent caching
        const timestamp = new Date().getTime();
        
        const response = await fetch(`${apiUrl}?_t=${timestamp}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            const unreadCount = data.messages ? data.messages.filter(m => !m.is_read).length : 0;
            
            if (unreadCount > 0) {
                messageCounter.textContent = unreadCount > 99 ? '99+' : unreadCount;
                messageCounter.style.display = 'block';
                messageCounter.classList.add('has-unread');
            } else {
                messageCounter.style.display = 'none';
            }
        }
    } catch (error) {
    }
}

// Refresh message count periodically (every 30 seconds)
setInterval(() => {
    loadMessageCount();
}, 30000);

// Make functions globally accessible
window.viewFlightDetails = viewFlightDetails;
window.handleLogout = handleLogout;
window.loadMessageCount = loadMessageCount;

// Handle hash navigation for direct tab access
function handleHashNavigation() {
    const hash = window.location.hash.substring(1); // Remove the #
    console.log('Company home: handleHashNavigation called with hash:', hash);
    
    if (hash && hash === 'profile') {
        console.log('Company home: Processing #profile hash');
        
        // Clear the hash from URL immediately to prevent loops
        history.replaceState(null, null, window.location.pathname);
        console.log('Company home: Hash cleared from URL');
        
        // For company home, navigate to the separate profile page
        setTimeout(() => {
            console.log('Company home: Navigating to profile page');
            window.location.href = 'company-profile.html';
        }, 100);
    }
}


