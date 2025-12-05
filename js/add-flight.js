document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const token = localStorage.getItem('token');
    
    if (!currentUser.email || currentUser.type !== 'company' || !token) {
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error('Please login as a company to add flights.');
        }
        setTimeout(() => {
            if (typeof Router !== 'undefined') {
                window.location.href = Router.getPath('login');
            } else {
                window.location.href = 'login.html';
            }
        }, 1500);
        return;
    }
    
    const addFlightForm = document.getElementById('addFlightForm');
    if (!addFlightForm) {
        console.error('Add flight form not found');
        return;
    }
    
    addFlightForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        try {
            const formData = new FormData(e.target);
            const itineraryText = formData.get('itinerary');
            
            if (!itineraryText || !itineraryText.trim()) {
                if (typeof AlertSystem !== 'undefined') {
                    AlertSystem.error('Please enter at least one city in the itinerary.');
                } else {
                    alert('Please enter at least one city in the itinerary.');
                }
                return;
            }
            
            const itinerary = itineraryText.split(',').map(city => city.trim()).filter(city => city);
            
            if (itinerary.length === 0) {
                if (typeof AlertSystem !== 'undefined') {
                    AlertSystem.error('Please enter valid cities separated by commas.');
                } else {
                    alert('Please enter valid cities separated by commas.');
                }
                return;
            }
            
            // Validate required fields
            const flightName = formData.get('flightName');
            const flightId = formData.get('flightId');
            const fees = parseFloat(formData.get('fees')) || 0;
            const maxPassengers = parseInt(formData.get('maxPassengers')) || 0;
            const startDate = formData.get('startDate');
            const startTime = formData.get('startTime');
            const endDate = formData.get('endDate');
            const endTime = formData.get('endTime');
            
            if (!flightName || !flightId || fees <= 0 || maxPassengers <= 0 || !startDate || !startTime || !endDate || !endTime) {
                if (typeof AlertSystem !== 'undefined') {
                    AlertSystem.error('Please fill in all required fields with valid values.');
                } else {
                    alert('Please fill in all required fields with valid values.');
                }
                return;
            }
            
            // Prepare API request data
            const apiData = {
                flight_name: flightName,
                flight_id: flightId,
                fees: fees,
                max_passengers: maxPassengers,
                itinerary: itinerary,
                departure_date: startDate,
                departure_time: startTime,
                arrival_date: endDate,
                arrival_time: endTime
            };
            
            // Get API URL
            const apiUrl = typeof AppConfig !== 'undefined' 
                ? AppConfig.getApiUrl('createFlight')
                : 'http://localhost:8000/api/flights/create_flight.php';
            
            // Show loading
            if (typeof AlertSystem !== 'undefined') {
                AlertSystem.info('Creating flight...');
            }
            
            // Call API
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(apiData)
            });
            
            const data = await response.json();
            
            if (response.ok && response.status === 201) {
                alert('Flight created.');
                const redirectUrl = (typeof Router !== 'undefined' && Router.getPath) 
                    ? Router.getPath('companyHome') 
                    : 'company-home.html';
                window.location.href = redirectUrl;
            } else {
                // Error from API
                const errorMsg = data.message || 'Failed to create flight. Please try again.';
                
                if (response.status === 401 || response.status === 403) {
                    // Unauthorized - redirect to login
                    if (typeof AlertSystem !== 'undefined') {
                        AlertSystem.error(errorMsg + ' Redirecting to login...');
                    } else {
                        alert(errorMsg);
                    }
                    setTimeout(() => {
                        if (typeof Router !== 'undefined') {
                            window.location.href = Router.getPath('login');
                        } else {
                            window.location.href = 'login.html';
                        }
                    }, 2000);
                } else {
                    if (typeof AlertSystem !== 'undefined') {
                        AlertSystem.error(errorMsg);
                    } else {
                        alert(errorMsg);
                    }
                }
            }
        } catch (error) {
            alert('Failed to create flight.');
        }
    });
});


