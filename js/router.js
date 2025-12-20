/**
 * Router Configuration
 * Centralized routing for consistent navigation
 */

const Router = {
    // Base paths
    base: '',
    pages: 'pages',
    
    // Routes
    routes: {
        home: 'index.html',
        login: 'pages/login.html',
        register: 'pages/register.html',
        registerCompany: 'pages/register-company.html',
        registerPassenger: 'pages/register-passenger.html',
        companyHome: 'pages/company-home.html',
        passengerHome: 'pages/passenger-home.html',
        companyProfile: 'pages/company-profile.html',
        passengerProfile: 'pages/passenger-profile.html',
        companyMessages: 'pages/company-messages.html',
        passengerMessages: 'pages/passenger-messages.html',
        addFlight: 'pages/add-flight.html',
        flightDetails: 'pages/flight-details.html',
        flightInfo: 'pages/flight-info.html'
    },
    
    /**
     * Get the correct path based on current location
     */
    getPath(routeName) {
        const route = this.routes[routeName];
        if (!route) {
            console.error(`Route ${routeName} not found`);
            return this.routes.home;
        }
        
        // Check if we're in pages folder
        const pathname = window.location.pathname;
        const href = window.location.href;
        const filename = pathname.split('/').pop() || href.split('/').pop();
        
        // If current file is in pages folder (not index.html and ends with .html)
        const isInPagesFolder = filename !== 'index.html' && 
                                filename.endsWith('.html') &&
                                (pathname.includes('/pages/') || href.includes('/pages/') || !pathname.includes('index'));
        
        // If we're in pages folder, use relative path
        if (isInPagesFolder) {
            // Return relative path from pages folder
            if (routeName === 'home') {
                return '../index.html';
            } else if (route.startsWith('pages/')) {
                // Remove 'pages/' prefix for relative path
                return route.replace('pages/', '');
            }
            // If route doesn't start with pages/, it's already a relative path
            return route;
        }
        
        // If we're in root, use full path
        return route;
    },
    
    /**
     * Navigate to a route
     */
    navigate(routeName) {
        window.location.href = this.getPath(routeName);
    },
    
    /**
     * Get current route name
     */
    getCurrentRoute() {
        const path = window.location.pathname;
        if (path.includes('login.html')) return 'login';
        if (path.includes('register.html')) return 'register';
        if (path.includes('register-company.html')) return 'registerCompany';
        if (path.includes('register-passenger.html')) return 'registerPassenger';
        if (path.includes('company-home.html')) return 'companyHome';
        if (path.includes('passenger-home.html')) return 'passengerHome';
        if (path.includes('company-profile.html')) return 'companyProfile';
        if (path.includes('passenger-profile.html')) return 'passengerProfile';
        if (path.includes('company-messages.html')) return 'companyMessages';
        if (path.includes('passenger-messages.html')) return 'passengerMessages';
        if (path.includes('add-flight.html')) return 'addFlight';
        if (path.includes('flight-details.html')) return 'flightDetails';
        if (path.includes('flight-info.html')) return 'flightInfo';
        return 'home';
    }
};

