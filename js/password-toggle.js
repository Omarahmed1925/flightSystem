/**
 * Password Toggle Functionality
 * Adds eye icon to toggle password visibility
 */

document.addEventListener('DOMContentLoaded', function() {
    // Find all password toggle buttons
    const toggleButtons = document.querySelectorAll('.password-toggle');
    
    toggleButtons.forEach(button => {
        const passwordInput = button.previousElementSibling;
        
        if (!passwordInput || passwordInput.type !== 'password') {
            // Try to find the input in the parent container
            const container = button.parentElement;
            const input = container.querySelector('input[type="password"]');
            if (input) {
                setupToggle(button, input);
            }
        } else {
            setupToggle(button, passwordInput);
        }
    });
    
    // Also handle password inputs that might be added dynamically
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    passwordInputs.forEach(input => {
        // Check if it already has a toggle button
        const container = input.parentElement;
        if (container && !container.querySelector('.password-toggle')) {
            // Create toggle button if it doesn't exist
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'password-toggle';
            button.innerHTML = '👁️';
            button.setAttribute('aria-label', 'Toggle password visibility');
            button.style.cssText = 'position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; font-size: 1.2rem; color: var(--text-secondary); padding: 5px; z-index: 10;';
            
            // Make sure container has relative positioning
            if (getComputedStyle(container).position === 'static') {
                container.style.position = 'relative';
            }
            
            // Add padding to input if needed
            if (!input.style.paddingRight || parseInt(input.style.paddingRight) < 45) {
                input.style.paddingRight = '45px';
            }
            
            container.appendChild(button);
            setupToggle(button, input);
        }
    });
});

function setupToggle(button, input) {
    const eyeIcon = button.querySelector('.eye-icon') || button;
    
    button.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        if (input.type === 'password') {
            input.type = 'text';
            if (eyeIcon.tagName === 'SPAN') {
                eyeIcon.textContent = '👁️';
                eyeIcon.classList.add('hidden');
            } else {
                button.innerHTML = '<span class="eye-icon hidden">👁️</span>';
            }
            button.setAttribute('aria-label', 'Hide password');
        } else {
            input.type = 'password';
            if (eyeIcon.tagName === 'SPAN') {
                eyeIcon.textContent = '👁️';
                eyeIcon.classList.remove('hidden');
            } else {
                button.innerHTML = '<span class="eye-icon">👁️</span>';
            }
            button.setAttribute('aria-label', 'Show password');
        }
        
        // Maintain cursor position
        const cursorPosition = input.selectionStart;
        input.focus();
        setTimeout(() => {
            input.setSelectionRange(cursorPosition, cursorPosition);
        }, 0);
    });
    
    // Initialize button state
    if (input.type === 'password') {
        if (eyeIcon.tagName === 'SPAN') {
            eyeIcon.textContent = '👁️';
            eyeIcon.classList.remove('hidden');
        } else {
            button.innerHTML = '<span class="eye-icon">👁️</span>';
        }
        button.setAttribute('aria-label', 'Show password');
    } else {
        if (eyeIcon.tagName === 'SPAN') {
            eyeIcon.textContent = '👁️';
            eyeIcon.classList.add('hidden');
        } else {
            button.innerHTML = '<span class="eye-icon hidden">👁️</span>';
        }
        button.setAttribute('aria-label', 'Hide password');
    }
}

