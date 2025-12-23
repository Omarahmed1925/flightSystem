let allMessages = [];
let sentMessages = [];
let currentFilter = 'all';
let companies = [];

document.addEventListener('DOMContentLoaded', async function() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const token = localStorage.getItem('token');
    
    if (!currentUser.email || currentUser.type !== 'passenger') {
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

    // Initialize language
    if (typeof LanguageManager !== 'undefined') {
        LanguageManager.init();
    }
    
    await Promise.all([
        loadMessages(),
        loadCompanies()
    ]);
    
    // Setup compose form
    const composeForm = document.getElementById('composeForm');
    if (composeForm) {
        composeForm.addEventListener('submit', handleSendMessage);
    }
});

async function loadMessages() {
    const token = localStorage.getItem('token');
    const messagesList = document.getElementById('messagesList');
    
    try {
        messagesList.innerHTML = `<p class="empty-state">${LanguageManager.t('loadingMessages') || 'Loading messages...'}</p>`;
        
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('getMessages')
            : 'http://localhost:8000/api/messages/get_messages.php';
        
        const response = await fetch(`${apiUrl}?type=received`, {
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
        messagesList.innerHTML = `<p class="empty-state">${LanguageManager.t('errorLoadingMessages') || 'Error loading messages. Please refresh the page.'}</p>`;
        
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error((LanguageManager.t('failedToLoadMessages') || 'Failed to load messages') + ': ' + error.message);
        }
    }
}

async function loadSentMessages() {
    const token = localStorage.getItem('token');
    const sentMessagesList = document.getElementById('sentMessagesList');
    
    try {
        sentMessagesList.innerHTML = `<p class="empty-state">${LanguageManager.t('loadingSentMessages') || 'Loading sent messages...'}</p>`;
        
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('getMessages')
            : 'http://localhost:8000/api/messages/get_messages.php';
        
        const response = await fetch(`${apiUrl}?type=sent`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load sent messages');
        }
        
        const data = await response.json();
        sentMessages = data.messages || [];
        
        displaySentMessages();
        
    } catch (error) {
        console.error('Error loading sent messages:', error);
        sentMessagesList.innerHTML = `<p class="empty-state">${LanguageManager.t('errorLoadingSentMessages') || 'Error loading sent messages. Please refresh the page.'}</p>`;
        
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error((LanguageManager.t('failedToLoadSentMessages') || 'Failed to load sent messages') + ': ' + error.message);
        }
    }
}

async function loadCompanies() {
    const token = localStorage.getItem('token');
    const companySelect = document.getElementById('companySelect');
    
    try {
        // Get companies from users table
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('getUsers')
            : 'http://localhost:8000/api/auth/get_users.php';
        
        const response = await fetch(`${apiUrl}?type=company`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            companies = data.users || [];
            
            // Populate company select
            companySelect.innerHTML = `<option value="">${LanguageManager.t('selectCompany') || 'Select a company...'}</option>`;
            companies.forEach(company => {
                const option = document.createElement('option');
                option.value = company.id;
                option.textContent = company.name;
                companySelect.appendChild(option);
            });
        } else {
            // Fallback: create a simple option for manual entry
            companySelect.innerHTML = `<option value="">${LanguageManager.t('noCompaniesAvailable') || 'No companies available'}</option>`;
        }
        
    } catch (error) {
        console.error('Error loading companies:', error);
        companySelect.innerHTML = `<option value="">${LanguageManager.t('errorLoadingCompanies') || 'Error loading companies'}</option>`;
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
        filteredMessages = allMessages.filter(m => !m.isRead);
    }
    
    if (filteredMessages.length === 0) {
        const emptyText = currentFilter === 'unread' 
            ? (LanguageManager.t('noUnreadMessages') || 'No unread messages.')
            : (LanguageManager.t('noMessagesYet') || 'No messages yet. Messages from companies will appear here.');
        messagesList.innerHTML = `<p class="empty-state">${emptyText}</p>`;
        return;
    }
    
    messagesList.innerHTML = filteredMessages.map(message => {
        const date = new Date(message.createdAt);
        const locale = LanguageManager.currentLang === 'ar' ? 'ar-SA' : 'en-US';
        const formattedDate = date.toLocaleDateString(locale) + ' ' + date.toLocaleTimeString(locale, {hour: '2-digit', minute:'2-digit'});
        
        const unreadClass = !message.isRead ? 'unread' : '';
        const senderIcon = '✈️'; // Company icon
        
        return `
            <div class="message-item ${unreadClass}" onclick="markAsRead(${message.id})">
                <div class="message-header">
                    <div class="message-sender">
                        <div class="sender-avatar">${senderIcon}</div>
                        <div class="sender-info">
                            <h3>${escapeHtml(message.sender?.name || (LanguageManager.t('company') || 'Company'))}</h3>
                            <p>${escapeHtml(message.sender?.type || 'company')}</p>
                        </div>
                    </div>
                    <div class="message-date">${formattedDate}</div>
                </div>
                ${message.subject ? `<div class="message-subject">${escapeHtml(message.subject)}</div>` : ''}
                <div class="message-content">${escapeHtml(message.message)}</div>
            </div>
        `;
    }).join('');
}

function displaySentMessages() {
    const sentMessagesList = document.getElementById('sentMessagesList');
    
    if (sentMessages.length === 0) {
        sentMessagesList.innerHTML = `<p class="empty-state">${LanguageManager.t('noSentMessagesYet') || 'No sent messages yet.'}</p>`;
        return;
    }
    
    sentMessagesList.innerHTML = sentMessages.map(message => {
        const date = new Date(message.createdAt);
        const locale = LanguageManager.currentLang === 'ar' ? 'ar-SA' : 'en-US';
        const formattedDate = date.toLocaleDateString(locale) + ' ' + date.toLocaleTimeString(locale, {hour: '2-digit', minute:'2-digit'});
        
        const receiverIcon = '✈️'; // Company icon
        const toText = LanguageManager.t('to') || 'To';
        
        return `
            <div class="message-item">
                <div class="message-header">
                    <div class="message-sender">
                        <div class="sender-avatar">${receiverIcon}</div>
                        <div class="sender-info">
                            <h3>${toText}: ${escapeHtml(message.receiver?.name || (LanguageManager.t('company') || 'Company'))}</h3>
                            <p>${escapeHtml(message.receiver?.type || 'company')}</p>
                        </div>
                    </div>
                    <div class="message-date">${formattedDate}</div>
                </div>
                ${message.subject ? `<div class="message-subject">${escapeHtml(message.subject)}</div>` : ''}
                <div class="message-content">${escapeHtml(message.message)}</div>
            </div>
        `;
    }).join('');
}

async function handleSendMessage(e) {
    e.preventDefault();
    
    const token = localStorage.getItem('token');
    const formData = new FormData(e.target);
    
    const receiverId = formData.get('receiver_id');
    const subject = formData.get('subject');
    const message = formData.get('message');
    
    if (!receiverId) {
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error(LanguageManager.t('pleaseSelectCompany') || 'Please select a company to send the message to.');
        } else {
            alert(LanguageManager.t('pleaseSelectCompany') || 'Please select a company to send the message to.');
        }
        return;
    }
    
    if (!message.trim()) {
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error(LanguageManager.t('pleaseEnterMessage') || 'Please enter a message.');
        } else {
            alert(LanguageManager.t('pleaseEnterMessage') || 'Please enter a message.');
        }
        return;
    }
    
    try {
        const apiUrl = typeof AppConfig !== 'undefined' && AppConfig.getApiUrl
            ? AppConfig.getApiUrl('sendMessage')
            : 'http://localhost:8000/api/messages/send_message.php';
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                receiver_id: parseInt(receiverId),
                subject: subject || 'No Subject',
                message: message
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to send message');
        }
        
        const data = await response.json();
        
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.success(LanguageManager.t('messageSentSuccessfully') || 'Message sent successfully!');
        } else {
            alert(LanguageManager.t('messageSentSuccessfully') || 'Message sent successfully!');
        }
        
        // Clear form
        clearComposeForm();
        
        // Switch to sent tab and reload sent messages
        switchTab('sent');
        
    } catch (error) {
        console.error('Error sending message:', error);
        
        if (typeof AlertSystem !== 'undefined') {
            AlertSystem.error((LanguageManager.t('failedToSendMessage') || 'Failed to send message') + ': ' + error.message);
        } else {
            alert((LanguageManager.t('failedToSendMessage') || 'Failed to send message') + ': ' + error.message);
        }
    }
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
                message.isRead = true;
                displayMessages();
            }
        }
    } catch (error) {
        console.error('Error marking message as read:', error);
    }
}

function clearComposeForm() {
    const form = document.getElementById('composeForm');
    if (form) {
        form.reset();
    }
}

function switchTab(tabName) {
    const headerLinks = document.querySelectorAll('.nav-center .nav-link');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Remove active class from all header links and contents
    headerLinks.forEach(link => link.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));
    
    // Add active class to target content
    const targetContent = document.getElementById(tabName + '-tab');
    if (targetContent) targetContent.classList.add('active');
    
    // Add active class to corresponding header link
    headerLinks.forEach(link => {
        if ((tabName === 'inbox' && link.textContent.includes('📥')) ||
            (tabName === 'compose' && link.textContent.includes('✍️')) ||
            (tabName === 'sent' && link.textContent.includes('📤'))) {
            link.classList.add('active');
        }
    });
    
    // Load data when switching to specific tabs
    if (tabName === 'sent') {
        loadSentMessages();
    } else if (tabName === 'inbox') {
        loadMessages();
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize first tab as active
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        const firstLink = document.querySelector('.nav-center .nav-link');
        if (firstLink) firstLink.classList.add('active');
    }, 300);
});

// Make functions globally accessible
window.switchTab = switchTab;
window.filterMessages = filterMessages;
window.markAsRead = markAsRead;
window.clearComposeForm = clearComposeForm;
window.handleSendMessage = handleSendMessage;