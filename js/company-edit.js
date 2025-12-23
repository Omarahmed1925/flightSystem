/**
 * Company Edit JavaScript
 * Handles company profile editing with confirm/cancel functionality
 */

console.log('Company edit JS loaded on:', window.location.pathname);

document.addEventListener('DOMContentLoaded', function() {
    console.log('Company edit: DOM loaded');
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
        bio: currentUser.bio || '',
        address: currentUser.address || '',
        location: currentUser.location || '',
        username: currentUser.username || '',
        tel: currentUser.tel || '',
        email: currentUser.email || ''
    };
    
    // Populate form fields
    const fields = ['name', 'bio', 'address', 'location', 'username', 'email', 'tel'];
    fields.forEach(fieldName => {
        const field = document.getElementById(fieldName);
        if (field) {
            field.value = originalData[fieldName];
        }
    });
    
    console.log('Company edit data loaded:', originalData);
}

function setupEditHandlers() {
    const form = document.getElementById('editForm');
    const confirmButton = document.getElementById('confirmButton');
    const cancelButton = document.getElementById('cancelButton');
    
    if (!form || !confirmButton || !cancelButton) {
        console.error('Company edit form elements not found');
        return;
    }
    
    // Form submission (Confirm button)
    form.addEventListener('submit', handleConfirm);
    
    // Cancel button
    cancelButton.addEventListener('click', handleCancel);
    
    console.log('Company edit handlers setup complete');
}

async function handleConfirm(e) {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('Company edit: handleConfirm called');
    
    const formData = new FormData(e.target);
    const newData = {
        name: formData.get('name').trim(),
        bio: formData.get('bio').trim(),
        address: formData.get('address').trim(),
        location: formData.get('location').trim(),
        username: formData.get('username').trim(),
        tel: formData.get('tel').trim()
    };
    
    // Validate required fields
    if (!newData.name || !newData.bio || !newData.address || !newData.username || !newData.tel) {
        await ConfirmationModal.warning('Please fill in all required fields.', 'Validation Error');
        return;
    }
    
    // Validate username format
    const usernamePattern = /^[a-zA-Z0-9_-]{3,20}$/;
    if (!usernamePattern.test(newData.username)) {
        await ConfirmationModal.warning('Username must be 3-20 characters long and contain only letters, numbers, underscores, and hyphens.', 'Invalid Username');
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
            
            // Set flag to indicate we just updated profile
            sessionStorage.setItem('justUpdatedProfile', 'true');
            
            // Show success and redirect to home page profile tab
            await ConfirmationModal.success('Company profile updated successfully!', 'Success');
            
            console.log('Company edit: Redirecting to home...');
            // Use replace to prevent back navigation issues
            window.location.replace('company-home.html#profile');
            
        } else {
            if (response.status === 409) {
                await ConfirmationModal.warning('This username is already taken. Please choose a different username.', 'Username Taken');
            } else {
                await ConfirmationModal.warning(data.message || 'Failed to update profile.', 'Update Failed');
            }
        }
        
    } catch (error) {
        console.error('Company update error:', error);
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
    console.log('Company edit: handleCancel called');
    
    // Save current data as-is and redirect to home page profile tab
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Set flag to indicate we just cancelled profile edit
    sessionStorage.setItem('justUpdatedProfile', 'true');
    
    console.log('Company edit: Redirecting to home (cancel)...');
    // Use replace to prevent back navigation issues
    window.location.replace('company-home.html#profile');
}