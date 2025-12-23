/**
 * SkyWing Landing Page - JavaScript
 * Handles loading screen, custom cursor, and interactive features
 */

// Apply theme immediately to prevent flash
(function() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
})();

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    initLoadingScreen();
    initThemeToggle();
    initSmoothScroll();
});

/**
 * Initialize Loading Screen Animation
 * Shows a plane flying toward the user, then fades out
 */
function initLoadingScreen() {
    const loadingScreen = document.querySelector('.loading-screen');
    
    if (!loadingScreen) return;
    
    // Hide loading screen after animation completes
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        
        // Remove from DOM after fade-out transition
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 800);
    }, 2000); // Match animation duration
}

/**
 * Initialize Theme Toggle
 * Switches between dark and light mode
 */
function initThemeToggle() {
    const themeToggle = document.querySelector('.theme-toggle') || document.getElementById('themeToggle');
    
    if (!themeToggle) return;
    
    // Check for saved theme preference or default to light
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeButtonText(themeToggle, currentTheme);
    
    // Remove any existing listeners to prevent duplicates
    const newButton = themeToggle.cloneNode(true);
    themeToggle.parentNode.replaceChild(newButton, themeToggle);
    
    newButton.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeButtonText(newButton, newTheme);
    });
}

/**
 * Update theme toggle button text
 */
function updateThemeButtonText(button, theme) {
    button.textContent = theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
}

// Make theme functions globally available
window.initThemeToggle = initThemeToggle;
window.updateThemeButtonText = updateThemeButtonText;

/**
 * Initialize Smooth Scroll for anchor links
 */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/**
 * Add parallax effect to hero section on scroll
 */
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero-content');
    
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.3}px)`;
        hero.style.opacity = 1 - (scrolled / 500);
    }
});

/**
 * Animate feature cards on scroll into view
 */
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe all feature cards
document.querySelectorAll('.feature-card').forEach(card => {
    observer.observe(card);
});











