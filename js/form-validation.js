/**
 * Form Validation JavaScript
 * Comprehensive validation for all forms
 */

class FormValidator {
    constructor() {
        this.rules = {
            email: {
                pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Please enter a valid email address'
            },
            password: {
                minLength: 6,
                pattern: /^(?=.*[a-zA-Z])(?=.*\d)/,
                message: 'Password must be at least 6 characters with letters and numbers'
            },
            name: {
                minLength: 2,
                pattern: /^[a-zA-Z\s'-]+$/,
                message: 'Name must contain only letters, spaces, hyphens, and apostrophes'
            },
            tel: {
                pattern: /^[\+]?[1-9][\d]{0,15}$/,
                message: 'Please enter a valid phone number'
            },
            flightCode: {
                pattern: /^[A-Z]{2,3}[0-9]{3,4}$/,
                message: 'Flight code must be 2-3 letters followed by 3-4 numbers (e.g., AA123)'
            },
            price: {
                pattern: /^\d+(\.\d{1,2})?$/,
                min: 0,
                message: 'Please enter a valid price (e.g., 99.99)'
            },
            number: {
                pattern: /^\d+$/,
                min: 1,
                message: 'Please enter a valid number'
            },
            city: {
                pattern: /^[a-zA-Z\s'-]+$/,
                minLength: 2,
                message: 'City name must contain only letters, spaces, hyphens, and apostrophes'
            },
            username: {
                pattern: /^[a-zA-Z0-9_-]{3,20}$/,
                message: 'Username must be 3-20 characters (letters, numbers, underscore, hyphen only)'
            }
        };
        
        this.init();
    }
    
    init() {
        // Add validation to all forms on page load
        document.addEventListener('DOMContentLoaded', () => {
            this.setupFormValidation();
        });
    }
    
    setupFormValidation() {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            const inputs = form.querySelectorAll('input, textarea, select');
            
            inputs.forEach(input => {
                // Add real-time validation
                input.addEventListener('blur', () => this.validateField(input));
                input.addEventListener('input', () => this.clearFieldError(input));
                
                // Add required field indicators
                if (input.hasAttribute('required')) {
                    this.addRequiredIndicator(input);
                }
            });
            
            // Add form submission validation
            form.addEventListener('submit', (e) => {
                if (!this.validateForm(form)) {
                    e.preventDefault();
                }
            });
        });
    }
    
    validateField(field) {
        const value = field.value.trim();
        const fieldType = this.getFieldType(field);
        const isRequired = field.hasAttribute('required');
        
        // Clear previous errors
        this.clearFieldError(field);
        
        // Check if required field is empty
        if (isRequired && !value) {
            this.showFieldError(field, 'This field is required');
            return false;
        }
        
        // Skip validation if field is empty and not required
        if (!value && !isRequired) {
            return true;
        }
        
        // Validate based on field type
        const rule = this.rules[fieldType];
        if (rule) {
            return this.applyRule(field, value, rule);
        }
        
        return true;
    }
    
    validateForm(form) {
        const inputs = form.querySelectorAll('input, textarea, select');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        return isValid;
    }
    
    getFieldType(field) {
        // Check data-validate attribute first
        if (field.hasAttribute('data-validate')) {
            return field.getAttribute('data-validate');
        }
        
        // Check input type
        const type = field.type;
        if (type === 'email') return 'email';
        if (type === 'password') return 'password';
        if (type === 'tel') return 'tel';
        if (type === 'number') return 'number';
        
        // Check name/id attributes
        const name = field.name || field.id || '';
        if (name.includes('email')) return 'email';
        if (name.includes('password')) return 'password';
        if (name.includes('name')) return 'name';
        if (name.includes('tel') || name.includes('phone')) return 'tel';
        if (name.includes('code')) return 'flightCode';
        if (name.includes('price') || name.includes('fee')) return 'price';
        if (name.includes('city')) return 'city';
        if (name.includes('username')) return 'username';
        
        return 'text';
    }
    
    applyRule(field, value, rule) {
        // Check minimum length
        if (rule.minLength && value.length < rule.minLength) {
            this.showFieldError(field, `Must be at least ${rule.minLength} characters long`);
            return false;
        }
        
        // Check maximum length
        if (rule.maxLength && value.length > rule.maxLength) {
            this.showFieldError(field, `Must be no more than ${rule.maxLength} characters long`);
            return false;
        }
        
        // Check pattern
        if (rule.pattern && !rule.pattern.test(value)) {
            this.showFieldError(field, rule.message);
            return false;
        }
        
        // Check minimum value (for numbers)
        if (rule.min !== undefined && parseFloat(value) < rule.min) {
            this.showFieldError(field, `Must be at least ${rule.min}`);
            return false;
        }
        
        // Check maximum value (for numbers)
        if (rule.max !== undefined && parseFloat(value) > rule.max) {
            this.showFieldError(field, `Must be no more than ${rule.max}`);
            return false;
        }
        
        return true;
    }
    
    showFieldError(field, message) {
        field.classList.add('error');
        
        // Remove existing error message
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
        
        // Add new error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        field.parentNode.appendChild(errorDiv);
        
        // Add shake animation
        field.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            field.style.animation = '';
        }, 500);
    }
    
    clearFieldError(field) {
        field.classList.remove('error');
        const errorDiv = field.parentNode.querySelector('.field-error');
        if (errorDiv) {
            errorDiv.remove();
        }
    }
    
    addRequiredIndicator(field) {
        const label = field.parentNode.querySelector('label');
        if (label && !label.querySelector('.required-indicator')) {
            const indicator = document.createElement('span');
            indicator.className = 'required-indicator';
            indicator.textContent = ' *';
            label.appendChild(indicator);
        }
    }
}

// Initialize form validator
new FormValidator();

// Export for use in other scripts
window.FormValidator = FormValidator;