/**
 * Dashboard JavaScript
 * Common dashboard functionality
 */

document.addEventListener('DOMContentLoaded', function() {
    // Wait a bit to ensure Router is loaded
    setTimeout(() => {
        checkAuth();
    }, 100);
});

function checkAuth() {
    try {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        
        // If on dashboard pages, redirect to login if not authenticated
        if (window.location.pathname.includes('home.html') || 
            window.location.pathname.includes('profile.html') ||
            window.location.pathname.includes('add-flight') ||
            window.location.pathname.includes('flight-details') ||
            window.location.pathname.includes('flight-info')) {
            
            if (!currentUser || !currentUser.email || !currentUser.type) {
                console.log('No valid user session found, redirecting to login');
                // Use Router if available, otherwise direct path
                let loginPath = 'login.html';
                if (typeof Router !== 'undefined' && Router.getPath) {
                    loginPath = Router.getPath('login');
                }
                window.location.href = loginPath;
            } else {
                console.log('User authenticated:', currentUser.email, 'Type:', currentUser.type);
            }
        }
    } catch (error) {
        console.error('Error checking auth:', error);
        window.location.href = 'login.html';
    }
}

