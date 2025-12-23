let allMessages = [];
let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const token = localStorage.getItem('token');
    
    if (!currentUser.email || currentUser.type !== 'company') {
        window.location.href = Router.getPath('login');
        return;
    }
    
    if (!token) {
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error('Authentication token not found. Please login again.');
        } else {
            alert('Authentication token not found. Please login again.');
        }
        setTimeout(() => {
            window.location.href = Router.getPath('login');
        }, 1500);
        return;
    }
    
    await loadMessages();
});

async function loadMessages() {
    const token = localStorage.getItem('token');
    const messagesList = document.getElementById('messagesList');
    
    try {
        messagesList.innerHTML = '<p class="empty-state">Loading messages...</p>';
        
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('getMessages')
            : 'http://localhost:8000/api/messages/get_messages.php';
        
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load messages');
        }
        
        const data = await response.json();
        allMessages = data.messages || [];
        
        displayMessages();
        
    } catch (error) {
        console.error('Error loading messages:', error);
        messagesList.innerHTML = '<p class="empty-state">Error loading messages. Please refresh the page.</p>';
        
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error('Failed to load messages: ' + error.message);
        }
    }
}

function filterMessages(filter) {
    currentFilter = filter;
    
    // Update filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    displayMessages();
}

function displayMessages() {
    const messagesList = document.getElementById('messagesList');
    
    let filteredMessages = allMessages;
    if (currentFilter === 'unread') {
        filteredMessages = allMessages.filter(m => !m.is_read);
    }
    
    if (filteredMessages.length === 0) {
        const emptyText = currentFilter === 'unread' 
            ? 'No unread messages.'
            : 'No messages yet. Messages from passengers will appear here.';
        messagesList.innerHTML = `<p class="empty-state">${emptyText}</p>`;
        return;
    }
    
    messagesList.innerHTML = filteredMessages.map(message => {
        const date = new Date(message.created_at);
        const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        const unreadClass = !message.is_read ? 'unread' : '';
        const senderIcon = message.sender_type === 'passenger' ? '👤' : '✈️';
        
        return `
            <div class="message-item ${unreadClass}" onclick="markAsRead(${message.id})">
                <div class="message-header">
                    <div class="message-sender">
                        <div class="sender-avatar">${senderIcon}</div>
                        <div class="sender-info">
                            <h3>${escapeHtml(message.sender_name || 'Unknown')}</h3>
                            <p>${escapeHtml(message.sender_email || '')}</p>
                        </div>
                    </div>
                    <div class="message-date">${formattedDate}</div>
                </div>
                ${message.subject ? `<div class="message-subject">${escapeHtml(message.subject)}</div>` : ''}
                <div class="message-content">${escapeHtml(message.message)}</div>
                ${message.flight_name ? `<div class="message-flight">✈️ Flight: ${escapeHtml(message.flight_name)} (${escapeHtml(message.flight_code || 'N/A')})</div>` : ''}
            </div>
        `;
    }).join('');
}

async function markAsRead(messageId) {
    const token = localStorage.getItem('token');
    
    try {
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('markMessageRead')
            : 'http://localhost:8000/api/messages/mark_read.php';
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message_id: messageId
            })
        });
        
        if (response.ok) {
            // Update local message
            const message = allMessages.find(m => m.id === messageId);
            if (message) {
                message.is_read = true;
                displayMessages();
            }
        }
    } catch (error) {
        console.error('Error marking message as read:', error);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions globally accessible
window.filterMessages = filterMessages;
window.markAsRead = markAsRead;








