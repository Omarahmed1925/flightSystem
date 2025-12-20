document.addEventListener('DOMContentLoaded', function() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    if (!currentUser.email || currentUser.type !== 'company') {
        window.location.href = Router.getPath('login');
        return;
    }
    
    // Populate form
    document.getElementById('name').value = currentUser.name || '';
    document.getElementById('bio').value = currentUser.bio || '';
    document.getElementById('address').value = currentUser.address || '';
    document.getElementById('location').value = currentUser.location || '';
    document.getElementById('username').value = currentUser.username || '';
    document.getElementById('email').value = currentUser.email || '';
    document.getElementById('tel').value = currentUser.tel || '';
    
    // Handle form submission
    document.getElementById('profileForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        
        if (userIndex !== -1) {
            users[userIndex].name = formData.get('name');
            users[userIndex].bio = formData.get('bio');
            users[userIndex].address = formData.get('address');
            users[userIndex].location = formData.get('location');
            users[userIndex].username = formData.get('username');
            users[userIndex].tel = formData.get('tel');
            
            localStorage.setItem('users', JSON.stringify(users));
            
            // Update current user
            Object.assign(currentUser, users[userIndex]);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            if (typeof AlertSystem !== 'undefined') {
                AlertSystem.success('Profile updated successfully!').then(() => {
                    window.location.href = Router.getPath('companyHome');
                });
            } else {
                alert('Profile updated successfully!');
                window.location.href = Router.getPath('companyHome');
            }
        }
    });
});





