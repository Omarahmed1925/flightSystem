// Apply theme immediately to prevent flash
(function() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
})();

// Flag to prevent immediate edit button triggering after page load
let pageJustLoaded = true;

// Load passenger data - check auth first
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
            
            if (!currentUser || !currentUser.email || currentUser.type !== 'passenger') {
                window.location.href = 'login.html';
                return;
            }
            // Initialize language
            LanguageManager.init();
            // User is authenticated, proceed with loading data
            loadPassengerData();
            
            // Setup search form and profile controls after tabs are initialized
            setTimeout(() => {
                const searchForm = document.getElementById('searchForm');
                if (searchForm) {
                    searchForm.addEventListener('submit', handleSearch);
                }
                loadAllFlights();
                updateLanguageButton();
                // Check for unread messages
                checkUnreadMessages();
                
                // Handle hash navigation (e.g., #profile)
                handleHashNavigation();
                
                // Clear the page just loaded flag after a reasonable delay
                setTimeout(() => {
                    pageJustLoaded = false;
                }, 1000);
            }, 200);
            
            document.addEventListener('visibilitychange', function() {
                if (!document.hidden) {
                    loadPassengerFlights();
                }
            });
            
            window.addEventListener('focus', function() {
                loadPassengerFlights();
            });
            
            setInterval(() => {
                loadPassengerFlights();
                checkUnreadMessages();
            }, 30000);
        } catch (error) {
            window.location.href = 'login.html';
        }
    }, 200);
});

function loadPassengerData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    // Display passenger info
    document.getElementById('passengerName').textContent = currentUser.name;
    document.getElementById('passengerNameDisplay').textContent = currentUser.name;
    document.getElementById('passengerEmail').textContent = currentUser.email;
    document.getElementById('passengerTel').textContent = currentUser.tel || 'Not provided';
    document.getElementById('accountBalance').textContent = (currentUser.account || 0).toFixed(2);
    
    // Load profile data in profile tab
    loadProfileDataInTab();
    
    // Load flights
    loadPassengerFlights();
    
    // Setup search form (only if it exists - it's in the search tab)
    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', handleSearch);
    }
}

function loadProfileDataInTab() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    // Populate profile display in the profile tab
    const profileNameDisplay = document.getElementById('profileNameDisplay');
    const profileEmailDisplay = document.getElementById('profileEmailDisplay');
    const profileTelDisplay = document.getElementById('profileTelDisplay');
    const profileAccountDisplay = document.getElementById('profileAccountDisplay');
    const profilePhotoDisplay = document.getElementById('profilePhotoDisplay');
    const profilePassportDisplay = document.getElementById('profilePassportDisplay');
    const profileMemberSinceDisplay = document.getElementById('profileMemberSinceDisplay');
    
    if (profileNameDisplay) profileNameDisplay.textContent = currentUser.name || 'Not provided';
    if (profileEmailDisplay) profileEmailDisplay.textContent = currentUser.email || 'Not provided';
    if (profileTelDisplay) profileTelDisplay.textContent = currentUser.tel || 'Not provided';
    if (profileAccountDisplay) {
        const balance = currentUser.account || currentUser.account_balance || 0;
        profileAccountDisplay.textContent = `$${parseFloat(balance).toFixed(2)}`;
    }
    if (profilePhotoDisplay) profilePhotoDisplay.textContent = currentUser.photo ? 'Photo uploaded' : 'No photo uploaded';
    if (profilePassportDisplay) profilePassportDisplay.textContent = currentUser.passport_img ? 'Document uploaded' : 'No document uploaded';
    if (profileMemberSinceDisplay) {
        const createdAt = currentUser.created_at;
        if (createdAt) {
            const date = new Date(createdAt);
            profileMemberSinceDisplay.textContent = date.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
        } else {
            profileMemberSinceDisplay.textContent = 'Not available';
        }
    }
}

// Setup profile edit button handler
function setupProfileEditButton() {
    console.log('Passenger home: setupProfileEditButton called');
    
    const editButton = document.getElementById('profileEditButton');
    if (editButton) {
        console.log('Passenger home: Edit button found, setting up handler');
        
        // Remove any existing event listeners by cloning the button
        const newEditButton = editButton.cloneNode(true);
        editButton.parentNode.replaceChild(newEditButton, editButton);
        
        // Add a single, clean event listener with safeguards
        newEditButton.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            console.log('Passenger home: Edit button clicked, pageJustLoaded:', pageJustLoaded);
            
            // Prevent immediate triggering after page load
            if (pageJustLoaded) {
                console.log('Edit button click ignored - page just loaded');
                return;
            }
            
            // Small delay to ensure this isn't triggered immediately
            setTimeout(() => {
                console.log('Passenger home: Navigating to edit page');
                window.location.href = 'passenger-edit.html';
            }, 50);
        });
    } else {
        console.log('Passenger home: Edit button not found');
    }
}

async function loadPassengerFlights() {
    const token = localStorage.getItem('token');
    
    if (!token) {
        // Silently redirect to login instead of showing error
        window.location.href = 'login.html';
        return;
    }
    
    try {
        // Fetch bookings from API
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('getBookings')
            : 'http://localhost:8000/api/bookings/get_bookings.php';
        
        // Add timestamp to prevent caching
        const timestamp = new Date().getTime();
        const urlWithTimestamp = `${apiUrl}?_t=${timestamp}`;
        
        const response = await fetch(urlWithTimestamp, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load bookings');
        }
        
        const data = await response.json();
        const bookings = data.bookings || [];
        
        // Separate flights by status and date
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // Today at 00:00:00
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const pastFlights = [];
        const currentFlights = [];
        const upcomingFlights = [];
        
        // Helper function to create flight object
        const createFlightObj = (booking) => ({
            id: booking.flightId,
            name: booking.flightName,
            code: booking.flightCode,
            itinerary: booking.itinerary || [],
            companyName: booking.companyName,
            fees: booking.amountPaid,
            departureDate: booking.departureDate,
            departureTime: booking.departureTime,
            status: booking.bookingStatus === 'completed' ? 'completed' : booking.bookingStatus === 'confirmed' ? 'confirmed' : 'pending',
            bookingStatus: booking.bookingStatus
        });
        
        bookings.forEach(booking => {
            // Skip cancelled bookings
            if (booking.bookingStatus === 'cancelled') {
                return;
            }
            
            const flightObj = createFlightObj(booking);
            
            // Parse departure date and time
            let departureDateTime = null;
            if (booking.departureDate) {
                departureDateTime = new Date(booking.departureDate);
                // If departure time is available, add it to the date
                if (booking.departureTime) {
                    const [hours, minutes] = booking.departureTime.split(':');
                    departureDateTime.setHours(parseInt(hours) || 0, parseInt(minutes) || 0, 0, 0);
                }
            }
            
            // PAST FLIGHTS: Completed bookings OR flights that departed more than 24 hours ago
            if (booking.bookingStatus === 'completed') {
                pastFlights.push(flightObj);
            } else if (departureDateTime) {
                const hoursSinceDeparture = (now - departureDateTime) / (1000 * 60 * 60);
                
                // If flight departed more than 24 hours ago, consider it past
                if (hoursSinceDeparture > 24) {
                    pastFlights.push(flightObj);
                }
                // CURRENT FLIGHTS: Departing today OR departed within last 24 hours
                else if (departureDateTime >= today && departureDateTime < tomorrow) {
                    // Departing today
                    currentFlights.push(flightObj);
                } else if (hoursSinceDeparture >= 0 && hoursSinceDeparture <= 24) {
                    // Departed within last 24 hours (in transit)
                    currentFlights.push(flightObj);
                }
                // UPCOMING FLIGHTS: Departing tomorrow or later
                else if (departureDateTime > now) {
                    upcomingFlights.push(flightObj);
                } else {
                    // Fallback: if date is in past but less than 24 hours, treat as current
                    currentFlights.push(flightObj);
                }
            } else {
                // No departure date - categorize by booking status
                if (booking.bookingStatus === 'pending') {
                    // Pending bookings = current (waiting for approval)
                    currentFlights.push(flightObj);
                } else if (booking.bookingStatus === 'confirmed') {
                    // Confirmed without date = upcoming (assumed future)
                    upcomingFlights.push(flightObj);
                }
            }
        });
        
        // Sort flights within each category
        pastFlights.sort((a, b) => {
            if (!a.departureDate || !b.departureDate) return 0;
            return new Date(b.departureDate) - new Date(a.departureDate); // Most recent first
        });
        
        currentFlights.sort((a, b) => {
            if (!a.departureDate || !b.departureDate) return 0;
            return new Date(a.departureDate) - new Date(b.departureDate); // Soonest first
        });
        
        upcomingFlights.sort((a, b) => {
            if (!a.departureDate || !b.departureDate) return 0;
            return new Date(a.departureDate) - new Date(b.departureDate); // Soonest first
        });
        
        // Display past flights
        const pastList = document.getElementById('pastFlightsList');
        if (pastFlights.length === 0) {
            pastList.innerHTML = '<p class="empty-state">No past travels yet.</p>';
        } else {
            pastList.innerHTML = pastFlights.map(flight => createFlightCard(flight, 'completed')).join('');
        }
        
        // Display current flights
        const currentList = document.getElementById('currentFlightsList');
        if (currentFlights.length === 0) {
            currentList.innerHTML = '<p class="empty-state">No current flights.</p>';
        } else {
            currentList.innerHTML = currentFlights.map(flight => createFlightCard(flight, 'current')).join('');
        }
        
        // Display upcoming flights
        const upcomingList = document.getElementById('upcomingFlightsList');
        if (upcomingFlights.length === 0) {
            upcomingList.innerHTML = '<p class="empty-state">No upcoming flights.</p>';
        } else {
            upcomingList.innerHTML = upcomingFlights.map(flight => createFlightCard(flight, 'upcoming')).join('');
        }
        
    } catch (error) {
        document.getElementById('pastFlightsList').innerHTML = '<p class="empty-state">Error loading flights.</p>';
        document.getElementById('currentFlightsList').innerHTML = '<p class="empty-state">Error loading flights.</p>';
        document.getElementById('upcomingFlightsList').innerHTML = '<p class="empty-state">Error loading flights.</p>';
    }
}

function createFlightCard(flight, statusType) {
    // Determine status class and text based on statusType
    let statusClass, statusText;
    if (statusType === 'completed') {
        statusClass = 'completed';
        statusText = LanguageManager.t('completed') || 'Completed';
    } else if (statusType === 'upcoming') {
        statusClass = 'active';
        statusText = LanguageManager.t('upcoming') || 'Upcoming';
    } else { // current
        statusClass = 'active';
        statusText = LanguageManager.t('current') || 'Current';
    }
    
    // Format date for display
    let formattedDate = '';
    if (flight.departureDate) {
        const date = new Date(flight.departureDate);
        formattedDate = date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }
    
    // Add booking status indicator
    let bookingStatusBadge = '';
    if (flight.bookingStatus === 'pending') {
        bookingStatusBadge = '<span class="status pending" style="margin-left: 0.5rem; font-size: 0.85rem;">⏳ Pending Approval</span>';
    } else if (flight.bookingStatus === 'confirmed' && statusType === 'current') {
        bookingStatusBadge = '<span class="status active" style="margin-left: 0.5rem; font-size: 0.85rem;">✈️ In Transit</span>';
    }
    
    return `
        <div class="flight-card">
            <div class="flight-header">
                <h3>${escapeHtml(flight.name || 'Flight')}</h3>
                <span class="flight-id">Code: ${escapeHtml(flight.code || flight.id || 'N/A')}</span>
            </div>
            <div class="flight-info">
                <p><strong>Route:</strong> ${escapeHtml(flight.itinerary && flight.itinerary.length > 0 ? flight.itinerary.join(' → ') : 'N/A')}</p>
                <p><strong>Company:</strong> ${escapeHtml(flight.companyName || 'N/A')}</p>
                ${formattedDate ? `<p><strong>Departure:</strong> ${formattedDate} ${flight.departureTime || ''}</p>` : ''}
                ${flight.fees ? `<p><strong>Amount Paid:</strong> $${parseFloat(flight.fees).toFixed(2)}</p>` : ''}
                <p><strong>Status:</strong> <span class="status ${statusClass}">${statusText}</span>${bookingStatusBadge}</p>
            </div>
        </div>
    `;
}

async function loadAllFlights() {
    const token = localStorage.getItem('token');
    const allFlightsList = document.getElementById('allFlightsList');
    
    if (!token) {
        allFlightsList.innerHTML = '<p class="empty-state">Please login to view flights.</p>';
        return;
    }
    
    try {
        // Show loading
        allFlightsList.innerHTML = '<p class="empty-state">Loading flights...</p>';
        
        // Get API URL
        const apiUrl = typeof AppConfig !== 'undefined' 
            ? AppConfig.getApiUrl('getFlights')
            : 'http://localhost:8000/api/flights/get_flights.php';
        
        // Add timestamp to prevent caching
        const timestamp = new Date().getTime();
        
        // Fetch all active flights (no company_id filter = all flights)
        const response = await fetch(`${apiUrl}?status=active&_t=${timestamp}`, {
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
        
        // Filter only active flights and calculate available seats
        const activeFlights = flights
            .filter(flight => flight.status === 'active')
            .map(flight => ({
                ...flight,
                availableSeats: flight.maxPassengers - (flight.registeredPassengers || 0)
            }));
        
        if (activeFlights.length === 0) {
            allFlightsList.innerHTML = '<p class="empty-state">No flights available at the moment.</p>';
            return;
        }
        
        // Display flights
        allFlightsList.innerHTML = activeFlights.map(flight => `
            <div class="flight-card clickable" onclick="viewFlightInfo(${flight.id}, ${flight.companyId})">
                <div class="flight-header">
                    <h3>${escapeHtml(flight.name)}</h3>
                    <span class="flight-id">Code: ${escapeHtml(flight.code)}</span>
                </div>
                <div class="flight-info">
                    <p><strong>Route:</strong> ${escapeHtml(flight.itinerary ? flight.itinerary.join(' → ') : 'N/A')}</p>
                    <p><strong>Company:</strong> ${escapeHtml(flight.companyName || 'N/A')}</p>
                    <p><strong>Fees:</strong> $${flight.fees.toFixed(2)}</p>
                    <p><strong>Available Seats:</strong> ${flight.availableSeats} / ${flight.maxPassengers}</p>
                    ${flight.departureDate ? `<p><strong>Departure:</strong> ${flight.departureDate} ${flight.departureTime || ''}</p>` : ''}
                    ${flight.arrivalDate ? `<p><strong>Arrival:</strong> ${flight.arrivalDate} ${flight.arrivalTime || ''}</p>` : ''}
                    <p><strong>Status:</strong> <span class="status ${flight.status || 'active'}">${(flight.status || 'active').charAt(0).toUpperCase() + (flight.status || 'active').slice(1)}</span></p>
                </div>
            </div>
        `).join('');
            } catch (error) {
                allFlightsList.innerHTML = '<p class="empty-state">Error loading flights.</p>';
            }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function handleSearch(e) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    if (!token) {
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error('Please login to search flights.');
        } else {
            alert('Please login to search flights.');
        }
        return;
    }
    
    const from = document.getElementById('from').value.trim().toLowerCase();
    const to = document.getElementById('to').value.trim().toLowerCase();
    const departureDate = document.getElementById('departureDate').value;
    const maxPrice = document.getElementById('maxPrice').value;
    const minSeats = document.getElementById('minSeats').value || 1;
    const companyName = document.getElementById('companyName').value.trim().toLowerCase();
    const sortBy = document.getElementById('sortBy').value;
    
    // Show loading
    const resultsDiv = document.getElementById('searchResults');
    resultsDiv.innerHTML = '<p class="empty-state">Searching flights...</p>';
    
    try {
        // Fetch all active flights from API
        const apiUrl = typeof AppConfig !== 'undefined' 
            ? AppConfig.getApiUrl('getFlights')
            : 'http://localhost:8000/api/flights/get_flights.php';
        
        // Add timestamp to prevent caching
        const timestamp = new Date().getTime();
        
        const response = await fetch(`${apiUrl}?status=active&_t=${timestamp}`, {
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
        
        // Filter flights based on search criteria
        let filteredFlights = flights.filter(flight => {
            // Only show active flights
            if (flight.status !== 'active') {
                return false;
            }
            
            // Route filter (from/to)
            if (from || to) {
                if (!flight.itinerary || flight.itinerary.length === 0) {
                    return false;
                }
                
                const itineraryLower = flight.itinerary.map(city => city.toLowerCase());
                
                if (from && !itineraryLower.some(city => city.includes(from))) {
                    return false;
                }
                
                if (to && !itineraryLower.some(city => city.includes(to))) {
                    return false;
                }
                
                // If both from and to are specified, check if from comes before to
                if (from && to) {
                    const fromIndex = itineraryLower.findIndex(city => city.includes(from));
                    const toIndex = itineraryLower.findIndex(city => city.includes(to));
                    if (fromIndex === -1 || toIndex === -1 || fromIndex >= toIndex) {
                        return false;
                    }
                }
            }
            
            // Company name filter
            if (companyName && flight.companyName) {
                if (!flight.companyName.toLowerCase().includes(companyName)) {
                    return false;
                }
            }
            
            // Calculate available seats
            const availableSeats = flight.maxPassengers - (flight.registeredPassengers || 0);
            
            // Min seats filter
            if (availableSeats < parseInt(minSeats)) {
                return false;
            }
            
            // Price filter
            const flightPrice = parseFloat(flight.fees) || 0;
            if (maxPrice && flightPrice > parseFloat(maxPrice)) {
                return false;
            }
            
            // Date filter
            if (departureDate && flight.departureDate) {
                if (flight.departureDate !== departureDate) {
                    return false;
                }
            }
            
            return true;
        });
        
        // Add available seats to each flight
        filteredFlights = filteredFlights.map(flight => ({
            ...flight,
            availableSeats: flight.maxPassengers - (flight.registeredPassengers || 0),
            price: parseFloat(flight.fees) || 0
        }));
        
        // Sort results
        filteredFlights = sortFlights(filteredFlights, sortBy);
        
        // Display results
        displaySearchResults(filteredFlights);
        
    } catch (error) {
        resultsDiv.innerHTML = '<p class="empty-state">Error searching flights.</p>';
    }
}

function sortFlights(flights, sortBy) {
    switch(sortBy) {
        case 'price-low':
            return flights.sort((a, b) => a.price - b.price);
        case 'price-high':
            return flights.sort((a, b) => b.price - a.price);
        case 'seats':
            return flights.sort((a, b) => b.availableSeats - a.availableSeats);
        case 'company':
            return flights.sort((a, b) => a.companyName.localeCompare(b.companyName));
        default:
            return flights;
    }
}

function clearFilters() {
    document.getElementById('searchForm').reset();
    document.getElementById('searchResults').innerHTML = '';
}

function displaySearchResults(flights) {
    const resultsDiv = document.getElementById('searchResults');
    
    if (flights.length === 0) {
        resultsDiv.innerHTML = '<p class="empty-state">No flights found matching your search criteria.</p>';
        return;
    }
    
    resultsDiv.innerHTML = `
        <h3 style="margin-top: 2rem; margin-bottom: 1rem; color: var(--accent-primary);">Available Flights (${flights.length})</h3>
        ${flights.map(flight => `
            <div class="flight-card clickable" onclick="viewFlightInfo(${flight.id}, ${flight.companyId})" style="margin-bottom: 1rem;">
                <div class="flight-header">
                    <h3>${escapeHtml(flight.name || 'Flight')}</h3>
                    <span class="flight-id">Code: ${escapeHtml(flight.code || flight.id || 'N/A')}</span>
                </div>
                <div class="flight-info">
                    <p><strong>Route:</strong> ${escapeHtml(flight.itinerary && flight.itinerary.length > 0 ? flight.itinerary.join(' → ') : 'N/A')}</p>
                    <p><strong>Company:</strong> ${escapeHtml(flight.companyName || 'N/A')}</p>
                    <p><strong>Fees:</strong> $${parseFloat(flight.fees || 0).toFixed(2)}</p>
                    <p><strong>Available Seats:</strong> ${flight.availableSeats} / ${flight.maxPassengers}</p>
                    ${flight.departureDate ? `<p><strong>Departure:</strong> ${flight.departureDate} ${flight.departureTime || ''}</p>` : ''}
                    ${flight.arrivalDate ? `<p><strong>Arrival:</strong> ${flight.arrivalDate} ${flight.arrivalTime || ''}</p>` : ''}
                    <p><strong>Status:</strong> <span class="status ${flight.status || 'active'}">${(flight.status || 'active').charAt(0).toUpperCase() + (flight.status || 'active').slice(1)}</span></p>
                </div>
            </div>
        `).join('')}
    `;
}

function viewFlightInfo(flightId, companyId) {
    // Ensure flightId is a number
    const flightIdNum = typeof flightId === 'string' ? parseInt(flightId) : flightId;
    sessionStorage.setItem('selectedFlightId', flightIdNum.toString());
    if (companyId) {
        sessionStorage.setItem('selectedCompanyId', companyId.toString());
    }
    if (typeof Router !== 'undefined' && Router.getPath) {
        window.location.href = Router.getPath('flightInfo');
    } else {
        window.location.href = 'flight-info.html';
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

// Switch tab function for header navigation
function switchTab(tabName) {
    const headerLinks = document.querySelectorAll('.nav-center .nav-link');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Remove active class from all header links and contents
    headerLinks.forEach(link => link.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));
    
    // Add active class to target content
    const targetContent = document.getElementById(tabName + '-tab');
    if (targetContent) targetContent.classList.add('active');
    
    // Add active class to corresponding header link
    headerLinks.forEach(link => {
        if (link.textContent.toLowerCase().includes(tabName) || 
            (tabName === 'dashboard' && link.textContent.includes('📊')) ||
            (tabName === 'search' && link.textContent.includes('🔍')) ||
            (tabName === 'home' && link.textContent.includes('🏠')) ||
            (tabName === 'profile' && link.textContent.includes('👤'))) {
            link.classList.add('active');
        }
    });
    
    // Reload data when switching to specific tabs
    if (tabName === 'home') {
        loadAllFlights();
    } else if (tabName === 'dashboard') {
        loadPassengerFlights();
    } else if (tabName === 'profile') {
        loadProfileDataInTab();
        // Add a longer delay before setting up the edit button to prevent immediate triggering
        setTimeout(() => {
            setupProfileEditButton();
        }, 300);
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Initialize first tab as active
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        const firstLink = document.querySelector('.nav-center .nav-link');
        if (firstLink) firstLink.classList.add('active');
    }, 300);
});

function openMessages() {
    // Open messages page in a new tab
    const messagesUrl = typeof Router !== 'undefined' && Router.getPath 
        ? Router.getPath('passengerMessages')
        : 'passenger-messages.html';
    window.open(messagesUrl, '_blank');
}

async function checkUnreadMessages() {
    const token = localStorage.getItem('token');
    
    if (!token) return;
    
    try {
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('getMessages')
            : 'http://localhost:8000/api/messages/get_messages.php';
        
        // Add timestamp to prevent caching
        const timestamp = new Date().getTime();
        
        const response = await fetch(`${apiUrl}?type=received&_t=${timestamp}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Cache-Control': 'no-cache'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            const unreadCount = data.unread_count || 0;
            
            const badge = document.getElementById('unreadBadge');
            if (badge) {
                if (unreadCount > 0) {
                    badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
                    badge.style.display = 'flex';
                } else {
                    badge.style.display = 'none';
                }
            }
        }
    } catch (error) {
        console.error('Error checking unread messages:', error);
    }
}

// Make functions globally accessible
window.switchTab = switchTab;
window.viewFlightInfo = viewFlightInfo;
window.handleLogout = handleLogout;
window.handleSearch = handleSearch;
window.clearFilters = clearFilters;
window.openMessages = openMessages;
window.checkUnreadMessages = checkUnreadMessages;

// Handle hash navigation for direct tab access
function handleHashNavigation() {
    const hash = window.location.hash.substring(1); // Remove the #
    console.log('Passenger home: handleHashNavigation called with hash:', hash);
    
    if (hash && hash === 'profile') {
        console.log('Passenger home: Processing #profile hash');
        
        // Check if we just updated profile to prevent auto-redirect loops
        const justUpdated = sessionStorage.getItem('justUpdatedProfile');
        if (justUpdated) {
            console.log('Passenger home: Just updated profile, clearing flag');
            sessionStorage.removeItem('justUpdatedProfile');
        }
        
        // Clear the hash from URL immediately to prevent loops
        history.replaceState(null, null, window.location.pathname);
        console.log('Passenger home: Hash cleared from URL');
        
        // Add a delay to ensure DOM is ready and prevent immediate edit button triggering
        setTimeout(() => {
            console.log('Passenger home: Switching to profile tab');
            // Switch to profile tab
            switchTab('profile');
        }, 150);
    }
}


