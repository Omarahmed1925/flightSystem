/**
 * Forgot Password JavaScript
 */

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('forgotPasswordForm');
    
    if (form) {
        form.addEventListener('submit', handleForgotPassword);
    }
});

async function handleForgotPassword(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const email = formData.get('email');
    
    if (!email) {
        showMessage('Please enter your email address.', 'error');
        return;
    }
    
    try {
        showMessage('Sending reset link...', 'info');
        
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('forgotPassword')
            : 'http://localhost:8000/api/auth/forgot_password.php';
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Password reset link has been sent to your email!', 'success');
            
            // Clear form
            e.target.reset();
            
            // Redirect to login after 3 seconds
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 3000);
        } else {
            showMessage(data.message || 'Failed to send reset link. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Forgot password error:', error);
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
    }, 5000);
}