/**
 * Custom Alert Dialog System
 * Better looking alerts than default browser alerts
 */

const AlertSystem = {
    show(message, type = 'info', title = null, options = {}) {
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.className = 'custom-alert-overlay';
            
            const alert = document.createElement('div');
            alert.className = 'custom-alert';
            
            // Determine icon and title based on type
            const icons = {
                success: '✅',
                error: '❌',
                warning: '⚠️',
                info: 'ℹ️'
            };
            
            const defaultTitles = {
                success: (typeof LanguageManager !== 'undefined' && LanguageManager?.t) ? LanguageManager.t('success') : 'Success',
                error: (typeof LanguageManager !== 'undefined' && LanguageManager?.t) ? LanguageManager.t('error') : 'Error',
                warning: 'Warning',
                info: 'Information'
            };
            
            const alertTitle = title || defaultTitles[type] || 'Alert';
            const icon = icons[type] || icons.info;
            
            alert.innerHTML = `
                <button class="custom-alert-close" onclick="this.closest('.custom-alert-overlay').remove(); resolve(false);">×</button>
                <div class="custom-alert-header">
                    <div class="custom-alert-icon ${type}">${icon}</div>
                    <h3 class="custom-alert-title">${alertTitle}</h3>
                </div>
                <p class="custom-alert-message">${message}</p>
                <div class="custom-alert-buttons">
                    ${options.showCancel !== false ? `
                        <button class="custom-alert-btn custom-alert-btn-secondary" onclick="this.closest('.custom-alert-overlay').remove(); resolve(false);">
                            ${options.cancelText || ((typeof LanguageManager !== 'undefined' && LanguageManager?.t) ? LanguageManager.t('no') : 'Cancel')}
                        </button>
                    ` : ''}
                    <button class="custom-alert-btn custom-alert-btn-primary" onclick="this.closest('.custom-alert-overlay').remove(); resolve(true);">
                        ${options.confirmText || ((typeof LanguageManager !== 'undefined' && LanguageManager?.t) ? LanguageManager.t('yes') : 'OK')}
                    </button>
                </div>
            `;
            
            overlay.appendChild(alert);
            document.body.appendChild(overlay);
            
            // Close on overlay click
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.remove();
                    resolve(false);
                }
            });
            
            // Close on Escape key
            const handleEscape = (e) => {
                if (e.key === 'Escape') {
                    overlay.remove();
                    document.removeEventListener('keydown', handleEscape);
                    resolve(false);
                }
            };
            document.addEventListener('keydown', handleEscape);
        });
    },
    
    success(message, title = null, options = {}) {
        return this.show(message, 'success', title, options);
    },
    
    error(message, title = null, options = {}) {
        return this.show(message, 'error', title, options);
    },
    
    warning(message, title = null, options = {}) {
        return this.show(message, 'warning', title, options);
    },
    
    info(message, title = null, options = {}) {
        return this.show(message, 'info', title, options);
    },
    
    confirm(message, title = 'Confirm', options = {}) {
        return this.show(message, 'warning', title, {
            ...options,
            confirmText: options.confirmText || 'Yes',
            cancelText: options.cancelText || 'No'
        });
    }
};

// Override default alert
window.customAlert = AlertSystem.show.bind(AlertSystem);
window.customConfirm = AlertSystem.confirm.bind(AlertSystem);





