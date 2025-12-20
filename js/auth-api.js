/**
 * Authentication JavaScript - API Version
 * Handles login, registration using backend API
 */

// API Configuration
const API_BASE_URL = 'http://localhost:8000/api';

document.addEventListener('DOMContentLoaded', function() {
    initAuthForms();
});

function initAuthForms() {
    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Register Form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    // Company Additional Info Form
    const companyForm = document.getElementById('companyForm');
    if (companyForm) {
        companyForm.addEventListener('submit', handleCompanyComplete);
    }

    // Passenger Additional Info Form
    const passengerForm = document.getElementById('passengerForm');
    if (passengerForm) {
        passengerForm.addEventListener('submit', handlePassengerComplete);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');
    
    if (!email || !password) {
        showMessage('Please enter both email and password.', 'error');
        return;
    }
    
    try {
        showMessage('Logging in...', 'info');
        
        const response = await fetch(`${API_BASE_URL}/auth/login.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok && data.token && data.user) {
            // Store token and user data
            localStorage.setItem('token', data.token);
            localStorage.setItem('currentUser', JSON.stringify(data.user));
            
            // Verify token was stored
            const storedToken = localStorage.getItem('token');
            if (!storedToken) {
                showMessage('Failed to store authentication token. Please try again.', 'error');
                return;
            }
            
            showMessage('Login successful! Redirecting...', 'success');
            
            // Redirect based on user type
            setTimeout(() => {
                const redirectPath = data.user.type === 'company' ? 'company-home.html' : 'passenger-home.html';
                window.location.href = redirectPath;
            }, 1000);
        } else {
            showMessage(data.message || 'Login failed. Please check your credentials and try again.', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showMessage('Network error. Please check your connection and try again.', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = {
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
        tel: formData.get('tel'),
        user_type: formData.get('userType')
    };
    
    // Store temporarily for additional info page
    sessionStorage.setItem('tempUser', JSON.stringify(userData));
    
    // Redirect to additional info page based on type
    if (userData.user_type === 'company') {
        window.location.href = Router.getPath('registerCompany');
    } else if (userData.user_type === 'passenger') {
        window.location.href = Router.getPath('registerPassenger');
    }
}

async function handleCompanyComplete(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const tempUser = JSON.parse(sessionStorage.getItem('tempUser') || '{}');
    
    if (!tempUser.email || !tempUser.user_type) {
        showMessage('Registration error: Missing user data. Please start over.', 'error');
        window.location.href = 'register.html';
        return;
    }
    
    const registrationData = {
        email: tempUser.email,
        password: tempUser.password,
        name: tempUser.name,
        tel: tempUser.tel,
        user_type: tempUser.user_type,
        bio: formData.get('bio') || '',
        address: formData.get('address') || '',
        location: formData.get('location') || '',
        username: formData.get('username') || ''
    };
    
    try {
        showMessage('Creating account...', 'info');
        
        const response = await fetch(`${API_BASE_URL}/auth/register.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(registrationData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            sessionStorage.removeItem('tempUser');
            showMessage('Registration successful! Please login.', 'success');
            
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            // Show detailed error message
            const errorMsg = data.message || 'Registration failed. Please try again.';
            console.error('Registration failed:', data);
            showMessage(errorMsg, 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showMessage('Network error. Please check your connection and try again.', 'error');
    }
}

async function handlePassengerComplete(e) {
    e.preventDefault();
    
    const tempUser = JSON.parse(sessionStorage.getItem('tempUser') || '{}');
    
    if (!tempUser.email || !tempUser.user_type) {
        showMessage('Registration error: Missing user data. Please start over.', 'error');
        window.location.href = 'register.html';
        return;
    }
    
    const registrationData = {
        email: tempUser.email,
        password: tempUser.password,
        name: tempUser.name,
        tel: tempUser.tel,
        user_type: tempUser.user_type
    };
    
    try {
        showMessage('Creating account...', 'info');
        
        const response = await fetch(`${API_BASE_URL}/auth/register.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(registrationData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            sessionStorage.removeItem('tempUser');
            showMessage('Registration successful! Please login.', 'success');
            
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            // Show detailed error message
            const errorMsg = data.message || 'Registration failed. Please try again.';
            console.error('Registration failed:', data);
            showMessage(errorMsg, 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showMessage('Network error. Please check your connection and try again.', 'error');
    }
}

function showMessage(message, type) {
    // Remove existing messages
    const existing = document.querySelector('.auth-message');
    if (existing) existing.remove();
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `auth-message ${type}`;
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10001;
        animation: slideIn 0.3s ease-out;
        ${type === 'success' ? 'background: #4caf50;' : type === 'info' ? 'background: #2196f3;' : 'background: #f44336;'}
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => messageDiv.remove(), 300);
    }, 3000);
}
