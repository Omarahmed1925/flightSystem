/**
 * Confirmation Modal Component
 * Creates beautiful confirmation dialogs that match the SkyWing design
 */

class ConfirmationModal {
    constructor() {
        this.modal = null;
        this.isOpen = false;
    }
    
    show(options = {}) {
        return new Promise((resolve) => {
            // Default options
            const config = {
                title: options.title || 'Confirm Action',
                message: options.message || 'Are you sure you want to proceed?',
                confirmText: options.confirmText || 'Confirm',
                cancelText: options.cancelText || 'Cancel',
                type: options.type || 'info', // info, warning, danger, success
                showCancel: options.showCancel !== false,
                ...options
            };
            
            // Remove existing modal if any
            this.close();
            
            // Create modal HTML
            this.modal = document.createElement('div');
            this.modal.className = 'confirmation-modal-overlay';
            this.modal.innerHTML = this.createModalHTML(config);
            
            // Add to DOM
            document.body.appendChild(this.modal);
            
            // Add event listeners
            this.setupEventListeners(resolve, config);
            
            // Show modal with animation
            setTimeout(() => {
                this.modal.classList.add('show');
                this.isOpen = true;
            }, 10);
        });
    }
    
    createModalHTML(config) {
        const iconMap = {
            info: '💬',
            warning: '⚠️',
            danger: '🚨',
            success: '✅',
            question: '❓'
        };
        
        const colorMap = {
            info: '#2196f3',
            warning: '#ff9800',
            danger: '#f44336',
            success: '#4caf50',
            question: '#64ffda'
        };
        
        const icon = iconMap[config.type] || iconMap.info;
        const color = colorMap[config.type] || colorMap.info;
        
        return `
            <div class="confirmation-modal">
                <div class="modal-header" style="border-top: 4px solid ${color};">
                    <div class="modal-icon" style="color: ${color};">${icon}</div>
                    <h3 class="modal-title">${config.title}</h3>
                </div>
                <div class="modal-body">
                    <p class="modal-message">${config.message}</p>
                </div>
                <div class="modal-footer">
                    ${config.showCancel ? `<button class="btn btn-secondary modal-cancel">${config.cancelText}</button>` : ''}
                    <button class="btn btn-primary modal-confirm" style="background: ${color}; border-color: ${color};">${config.confirmText}</button>
                </div>
            </div>
        `;
    }
    
    setupEventListeners(resolve, config) {
        const confirmBtn = this.modal.querySelector('.modal-confirm');
        const cancelBtn = this.modal.querySelector('.modal-cancel');
        const overlay = this.modal;
        
        // Confirm button
        confirmBtn.addEventListener('click', () => {
            this.close();
            resolve(true);
        });
        
        // Cancel button
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.close();
                resolve(false);
            });
        }
        
        // Click outside to cancel (if showCancel is true)
        if (config.showCancel) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    this.close();
                    resolve(false);
                }
            });
        }
        
        // Escape key to cancel (if showCancel is true)
        if (config.showCancel) {
            const handleEscape = (e) => {
                if (e.key === 'Escape' && this.isOpen) {
                    this.close();
                    resolve(false);
                    document.removeEventListener('keydown', handleEscape);
                }
            };
            document.addEventListener('keydown', handleEscape);
        }
    }
    
    close() {
        if (this.modal) {
            this.modal.classList.remove('show');
            setTimeout(() => {
                if (this.modal && this.modal.parentNode) {
                    this.modal.parentNode.removeChild(this.modal);
                }
                this.modal = null;
                this.isOpen = false;
            }, 300);
        }
    }
    
    // Static method for quick use
    static confirm(options) {
        const modal = new ConfirmationModal();
        return modal.show(options);
    }
    
    // Convenience methods
    static info(message, title = 'Information') {
        return ConfirmationModal.confirm({
            type: 'info',
            title,
            message,
            showCancel: false,
            confirmText: 'OK'
        });
    }
    
    static warning(message, title = 'Warning') {
        return ConfirmationModal.confirm({
            type: 'warning',
            title,
            message,
            confirmText: 'Proceed',
            cancelText: 'Cancel'
        });
    }
    
    static danger(message, title = 'Danger') {
        return ConfirmationModal.confirm({
            type: 'danger',
            title,
            message,
            confirmText: 'Delete',
            cancelText: 'Cancel'
        });
    }
    
    static success(message, title = 'Success') {
        return ConfirmationModal.confirm({
            type: 'success',
            title,
            message,
            showCancel: false,
            confirmText: 'OK'
        });
    }
}

// Add CSS styles
const modalStyles = `
<style>
.confirmation-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(10, 25, 41, 0.8);
    backdrop-filter: blur(5px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    opacity: 0;
    transition: opacity 0.3s ease;
}

.confirmation-modal-overlay.show {
    opacity: 1;
}

.confirmation-modal {
    background: rgba(17, 34, 64, 0.95);
    border: 1px solid rgba(100, 255, 218, 0.3);
    border-radius: 15px;
    min-width: 400px;
    max-width: 500px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    transform: scale(0.9) translateY(-20px);
    transition: transform 0.3s ease;
    overflow: hidden;
}

.confirmation-modal-overlay.show .confirmation-modal {
    transform: scale(1) translateY(0);
}

[data-theme="light"] .confirmation-modal {
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(33, 150, 243, 0.3);
}

.modal-header {
    padding: 1.5rem;
    text-align: center;
    border-bottom: 1px solid rgba(100, 255, 218, 0.2);
}

[data-theme="light"] .modal-header {
    border-bottom: 1px solid rgba(33, 150, 243, 0.2);
}

.modal-icon {
    font-size: 2.5rem;
    margin-bottom: 0.5rem;
}

.modal-title {
    margin: 0;
    color: var(--text-primary);
    font-size: 1.25rem;
    font-weight: 600;
}

.modal-body {
    padding: 1.5rem;
}

.modal-message {
    margin: 0;
    color: var(--text-primary);
    line-height: 1.6;
    text-align: center;
}

.modal-footer {
    padding: 1rem 1.5rem 1.5rem;
    display: flex;
    gap: 1rem;
    justify-content: center;
}

.modal-footer .btn {
    min-width: 100px;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 500;
    transition: all 0.3s ease;
}

.modal-footer .btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.modal-cancel {
    background: rgba(100, 100, 100, 0.2);
    border: 1px solid rgba(100, 100, 100, 0.3);
    color: var(--text-primary);
}

.modal-cancel:hover {
    background: rgba(100, 100, 100, 0.3);
}

.modal-confirm {
    background: var(--accent-primary);
    border: 1px solid var(--accent-primary);
    color: var(--bg-primary);
}

/* Animation keyframes */
@keyframes modalSlideIn {
    from {
        opacity: 0;
        transform: scale(0.9) translateY(-20px);
    }
    to {
        opacity: 1;
        transform: scale(1) translateY(0);
    }
}

@keyframes modalSlideOut {
    from {
        opacity: 1;
        transform: scale(1) translateY(0);
    }
    to {
        opacity: 0;
        transform: scale(0.9) translateY(-20px);
    }
}
</style>
`;

// Inject styles into document
if (!document.querySelector('#confirmation-modal-styles')) {
    const styleElement = document.createElement('div');
    styleElement.id = 'confirmation-modal-styles';
    styleElement.innerHTML = modalStyles;
    document.head.appendChild(styleElement);
}

// Make it globally available
window.ConfirmationModal = ConfirmationModal;