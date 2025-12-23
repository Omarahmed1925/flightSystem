/**
 * Passenger Profile JavaScript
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
    const emailDisplay = document.getElementById('emailDisplay');
    const telDisplay = document.getElementById('telDisplay');
    const accountDisplay = document.getElementById('accountDisplay');
    const photoDisplay = document.getElementById('photoDisplay');
    const passportDisplay = document.getElementById('passportDisplay');
    const memberSinceDisplay = document.getElementById('memberSinceDisplay');
    
    if (nameDisplay) nameDisplay.textContent = currentUser.name || 'Not provided';
    if (emailDisplay) emailDisplay.textContent = currentUser.email || 'Not provided';
    if (telDisplay) telDisplay.textContent = currentUser.tel || 'Not provided';
    if (accountDisplay) {
        const balance = currentUser.account || currentUser.account_balance || 0;
        accountDisplay.textContent = `$${parseFloat(balance).toFixed(2)}`;
    }
    if (photoDisplay) photoDisplay.textContent = currentUser.photo ? 'Photo uploaded' : 'No photo uploaded';
    if (passportDisplay) passportDisplay.textContent = currentUser.passport_img ? 'Document uploaded' : 'No document uploaded';
    if (memberSinceDisplay) {
        const createdAt = currentUser.created_at;
        if (createdAt) {
            const date = new Date(createdAt);
            memberSinceDisplay.textContent = date.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
        } else {
            memberSinceDisplay.textContent = 'Not available';
        }
    }
    
    console.log('Passenger profile data loaded:', currentUser);
}

function setupEditButton() {
    const editButton = document.getElementById('editButton');
    
    if (!editButton) {
        console.error('Edit button not found');
        return;
    }
    
    editButton.addEventListener('click', () => {
        // Navigate to edit page
        window.location.href = 'passenger-edit.html';
    });
    
    console.log('Edit button setup complete');
}