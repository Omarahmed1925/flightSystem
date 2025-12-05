/**
 * Authentication JavaScript
 * Handles login, registration, and form submissions
 */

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

function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');
    
    if (!email || !password) {
        showMessage('Please enter both email and password.', 'error');
        return;
    }
    
    // Store user data in localStorage (simulating backend)
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        showMessage('Invalid email or password. Please try again.', 'error');
        return;
    }
    
    console.log('Found user:', user);
    
    // Make sure user object has all required fields
    // Handle different possible field names for type
    const userType = user.type || user.userType || user.accountType || '';
    
    const userToSave = {
        ...user,
        id: user.id || Date.now().toString(),
        email: user.email || email,
        password: user.password || password,
        name: user.name || '',
        tel: user.tel || '',
        type: userType.toLowerCase()
    };
    
    console.log('User to save:', userToSave);
    
    // Validate required fields
    if (!userToSave.email) {
        showMessage('User data error: Missing email.', 'error');
        return;
    }
    
    if (!userToSave.type || (userToSave.type !== 'company' && userToSave.type !== 'passenger')) {
        console.error('Invalid user type detected:', userToSave.type);
        console.error('Full user object:', user);
        showMessage('User data error: Invalid user type. Please register again or contact support.', 'error');
        return;
    }
    
    // Store current user session
    try {
        localStorage.setItem('currentUser', JSON.stringify(userToSave));
        console.log('User saved to localStorage');
        
        // Show success message
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.success('Login successful! Redirecting...');
        } else {
            showMessage('Login successful! Redirecting...', 'success');
        }
        
        // Redirect based on user type
        setTimeout(() => {
            const redirectPath = userToSave.type === 'company' ? 'company-home.html' : 'passenger-home.html';
            console.log('Redirecting to:', redirectPath);
            window.location.href = redirectPath;
        }, 1000);
    } catch (error) {
        console.error('Error saving user:', error);
        showMessage('Error saving session: ' + error.message, 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = {
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
        tel: formData.get('tel'),
        type: formData.get('userType'),
        id: Date.now().toString()
    };
    
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.email === userData.email)) {
        showMessage('Email already registered. Please login instead.', 'error');
        return;
    }
    
    // Store user data temporarily
    sessionStorage.setItem('tempUser', JSON.stringify(userData));
    
    // Redirect to additional info page based on type
    if (userData.type === 'company') {
        window.location.href = Router.getPath('registerCompany');
    } else if (userData.type === 'passenger') {
        window.location.href = Router.getPath('registerPassenger');
    }
}

function handleCompanyComplete(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const tempUser = JSON.parse(sessionStorage.getItem('tempUser') || '{}');
    
    // Ensure tempUser has required fields
    if (!tempUser.email || !tempUser.type) {
        showMessage('Registration error: Missing user data. Please start over.', 'error');
        window.location.href = 'register.html';
        return;
    }
    
    const companyData = {
        id: tempUser.id || Date.now().toString(),
        email: tempUser.email,
        password: tempUser.password,
        name: tempUser.name || '',
        tel: tempUser.tel || '',
        type: 'company',
        bio: formData.get('bio') || '',
        address: formData.get('address') || '',
        location: formData.get('location') || '',
        username: formData.get('username') || '',
        logo: null, // In real app, upload to server
        flights: [],
        account: 0
    };
    
    // Validate required fields
    if (!companyData.email || !companyData.type) {
        showMessage('Registration error: Missing required fields.', 'error');
        return;
    }
    
    try {
        // Save to users
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        users.push(companyData);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Set as current user
        localStorage.setItem('currentUser', JSON.stringify(companyData));
        
        // Verify it was saved
        const saved = JSON.parse(localStorage.getItem('currentUser') || '{}');
        if (!saved.email || !saved.type) {
            showMessage('Error saving user data.', 'error');
            return;
        }
        
        sessionStorage.removeItem('tempUser');
        
        showMessage('Registration successful! Redirecting...', 'success');
        setTimeout(() => {
            console.log('Redirecting company to home');
            window.location.href = 'company-home.html';
        }, 1500);
    } catch (error) {
        console.error('Error saving company:', error);
        showMessage('Error saving registration: ' + error.message, 'error');
    }
}

function handlePassengerComplete(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const tempUser = JSON.parse(sessionStorage.getItem('tempUser') || '{}');
    
    // Ensure tempUser has required fields
    if (!tempUser.email || !tempUser.type) {
        showMessage('Registration error: Missing user data. Please start over.', 'error');
        window.location.href = 'register.html';
        return;
    }
    
    const passengerData = {
        id: tempUser.id || Date.now().toString(),
        email: tempUser.email,
        password: tempUser.password,
        name: tempUser.name || '',
        tel: tempUser.tel || '',
        type: 'passenger',
        photo: null, // In real app, upload to server
        passportImg: null, // In real app, upload to server
        flights: {
            completed: [],
            pending: []
        },
        account: 0
    };
    
    // Validate required fields
    if (!passengerData.email || !passengerData.type) {
        showMessage('Registration error: Missing required fields.', 'error');
        return;
    }
    
    try {
        // Save to users
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        users.push(passengerData);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Set as current user
        localStorage.setItem('currentUser', JSON.stringify(passengerData));
        
        // Verify it was saved
        const saved = JSON.parse(localStorage.getItem('currentUser') || '{}');
        if (!saved.email || !saved.type) {
            showMessage('Error saving user data.', 'error');
            return;
        }
        
        sessionStorage.removeItem('tempUser');
        
        showMessage('Registration successful! Redirecting...', 'success');
        setTimeout(() => {
            console.log('Redirecting passenger to home');
            window.location.href = 'passenger-home.html';
        }, 1500);
    } catch (error) {
        console.error('Error saving passenger:', error);
        showMessage('Error saving registration: ' + error.message, 'error');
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
        ${type === 'success' ? 'background: #4caf50;' : 'background: #f44336;'}
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => messageDiv.remove(), 300);
    }, 3000);
}

