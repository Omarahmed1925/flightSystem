// Initialize language
document.addEventListener('DOMContentLoaded', function() {
    LanguageManager.init();
    updateLanguageButton();
});

function updateLanguageButton() {
    const btn = document.getElementById('languageToggle');
    if (btn) {
        btn.textContent = LanguageManager.currentLang === 'en' ? 'العربية' : 'English';
    }
}

// Override toggle to update button
const originalToggle = LanguageManager.toggleLanguage;
LanguageManager.toggleLanguage = function() {
    originalToggle.call(this);
    updateLanguageButton();
};

// Update year dynamically
document.getElementById('current-year').textContent = new Date().getFullYear();








