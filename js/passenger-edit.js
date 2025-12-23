/**
 * Passenger Edit JavaScript
 * Handles profile editing with confirm/cancel functionality
 */

document.addEventListener('DOMContentLoaded', function() {
    loadEditData();
    setupEditHandlers();
});

let originalData = {};

function loadEditData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const token = localStorage.getItem('token');
    
    if (!currentUser.email || !token) {
        window.location.href = 'login.html';
        return;
    }
    
    // Store original data
    originalData = {
        name: currentUser.name || '',
        tel: currentUser.tel || '',
        email: currentUser.email || ''
    };
    
    // Populate form fields
    const nameField = document.getElementById('name');
    const emailField = document.getElementById('email');
    const telField = document.getElementById('tel');
    
    if (nameField) nameField.value = originalData.name;
    if (emailField) emailField.value = originalData.email;
    if (telField) telField.value = originalData.tel;
    
    console.log('Edit data loaded:', originalData);
}

function setupEditHandlers() {
    const form = document.getElementById('editForm');
    const confirmButton = document.getElementById('confirmButton');
    const cancelButton = document.getElementById('cancelButton');
    
    if (!form || !confirmButton || !cancelButton) {
        console.error('Edit form elements not found');
        return;
    }
    
    // Form submission (Confirm button)
    form.addEventListener('submit', handleConfirm);
    
    // Cancel button
    cancelButton.addEventListener('click', handleCancel);
    
    console.log('Edit handlers setup complete');
}

async function handleConfirm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const newData = {
        name: formData.get('name').trim(),
        tel: formData.get('tel').trim()
    };
    
    // Validate required fields
    if (!newData.name || !newData.tel) {
        await ConfirmationModal.warning('Please fill in all required fields.', 'Validation Error');
        return;
    }
    
    try {
        // Show loading state
        const confirmButton = document.getElementById('confirmButton');
        confirmButton.innerHTML = '<span>⏳</span><span>Saving...</span>';
        confirmButton.disabled = true;
        
        const token = localStorage.getItem('token');
        const apiUrl = 'http://localhost:8000/api/auth/update_profile.php';
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Update localStorage
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            const updatedUser = { ...currentUser, ...data.user };
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            
            // Show success and redirect
            await ConfirmationModal.success('Profile updated successfully!', 'Success');
            window.location.href = 'passenger-profile.html';
            
        } else {
            await ConfirmationModal.warning(data.message || 'Failed to update profile.', 'Update Failed');
        }
        
    } catch (error) {
        console.error('Update error:', error);
        await ConfirmationModal.warning('Network error. Please try again.', 'Connection Error');
    } finally {
        // Restore button
        const confirmButton = document.getElementById('confirmButton');
        if (confirmButton) {
            confirmButton.innerHTML = '<span>✅</span><span>Confirm</span>';
            confirmButton.disabled = false;
        }
    }
}

async function handleCancel() {
    // Save current data as-is and redirect
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Redirect back to profile
    window.location.href = 'passenger-profile.html';
}