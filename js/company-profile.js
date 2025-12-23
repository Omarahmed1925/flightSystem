/**
 * Company Profile JavaScript
 * Handles profile viewing and navigation to edit page
 */

document.addEventListener('DOMContentLoaded', function() {
    loadProfileData();
    setupEditButton();
});

function loadProfileData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const token = localStorage.getItem('token');
    
    if (!currentUser.email || !token) {
        window.location.href = 'login.html';
        return;
    }
    
    // Populate profile display
    const nameDisplay = document.getElementById('nameDisplay');
    const bioDisplay = document.getElementById('bioDisplay');
    const addressDisplay = document.getElementById('addressDisplay');
    const locationDisplay = document.getElementById('locationDisplay');
    const usernameDisplay = document.getElementById('usernameDisplay');
    const emailDisplay = document.getElementById('emailDisplay');
    const telDisplay = document.getElementById('telDisplay');
    const logoDisplay = document.getElementById('logoDisplay');
    
    if (nameDisplay) nameDisplay.textContent = currentUser.name || 'Not provided';
    if (bioDisplay) bioDisplay.textContent = currentUser.bio || 'Not provided';
    if (addressDisplay) addressDisplay.textContent = currentUser.address || 'Not provided';
    if (locationDisplay) locationDisplay.textContent = currentUser.location || 'Not provided';
    if (usernameDisplay) usernameDisplay.textContent = currentUser.username || 'Not provided';
    if (emailDisplay) emailDisplay.textContent = currentUser.email || 'Not provided';
    if (telDisplay) telDisplay.textContent = currentUser.tel || 'Not provided';
    if (logoDisplay) logoDisplay.textContent = currentUser.logo ? 'Logo uploaded' : 'No logo uploaded';
    
    console.log('Company profile data loaded:', currentUser);
}

function setupEditButton() {
    const editButton = document.getElementById('editButton');
    
    if (!editButton) {
        console.error('Edit button not found');
        return;
    }
    
    editButton.addEventListener('click', () => {
        // Navigate to edit page
        window.location.href = 'company-edit.html';
    });
    
    console.log('Company edit button setup complete');
}