// Password Protection System
class PasswordProtection {
    constructor() {
        this.correctPassword = 'evelyne2025'; // Default password
        this.storageKey = 'evelyne_authenticated';
        this.attemptsKey = 'evelyne_login_attempts';
        this.lockoutKey = 'evelyne_lockout_until';
        this.maxAttempts = 5;
        this.lockoutTime = 15 * 60 * 1000; // 15 menit dalam milliseconds
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.checkLockoutStatus();
    }

    checkAuthentication() {
        const isAuthenticated = localStorage.getItem(this.storageKey);
        const authTimestamp = localStorage.getItem(`${this.storageKey}_timestamp`);
        const now = Date.now();
        const twentyFourHours = 24 * 60 * 60 * 1000;

        // Check if authentication is still valid (24 hours)
        if (isAuthenticated === 'true' && authTimestamp && (now - parseInt(authTimestamp)) < twentyFourHours) {
            this.grantAccess();
        } else {
            // Clear expired authentication
            localStorage.removeItem(this.storageKey);
            localStorage.removeItem(`${this.storageKey}_timestamp`);
            this.showPasswordScreen();
        }
    }

    setupEventListeners() {
        const passwordForm = document.getElementById('password-form');
        const passwordInput = document.getElementById('password-input');

        if (passwordForm && passwordInput) {
            passwordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.authenticate(passwordInput.value);
            });

            // Clear error message when user starts typing
            passwordInput.addEventListener('input', () => {
                this.hideMessages();
                this.clearInputError(passwordInput);
            });

            // Allow Enter key to submit
            passwordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.authenticate(passwordInput.value);
                }
            });

            // Auto-focus on password input
            setTimeout(() => {
                passwordInput.focus();
            }, 500);
        }
    }

    checkLockoutStatus() {
        const lockoutUntil = localStorage.getItem(this.lockoutKey);
        if (lockoutUntil && Date.now() < parseInt(lockoutUntil)) {
            this.showLockoutMessage();
            return true;
        } else {
            // Clear expired lockout
            localStorage.removeItem(this.lockoutKey);
            localStorage.removeItem(this.attemptsKey);
            return false;
        }
    }

    showLockoutMessage() {
        const lockoutUntil = localStorage.getItem(this.lockoutKey);
        const remainingTime = Math.ceil((parseInt(lockoutUntil) - Date.now()) / 1000 / 60);
        
        const errorMessage = this.createErrorMessage();
        errorMessage.innerHTML = `
            <i class="fas fa-lock"></i>
            <div>
                <strong>Akses Diblokir</strong>
                <p>Terlalu banyak percobaan login gagal. Coba lagi dalam ${remainingTime} menit.</p>
            </div>
        `;
        errorMessage.style.display = 'block';

        // Disable form
        const passwordInput = document.getElementById('password-input');
        const submitBtn = document.getElementById('password-submit');
        if (passwordInput) passwordInput.disabled = true;
        if (submitBtn) submitBtn.disabled = true;
    }

    authenticate(password) {
        if (this.checkLockoutStatus()) {
            return;
        }

        const submitBtn = document.getElementById('password-submit');
        const passwordInput = document.getElementById('password-input');
        const errorMessage = document.getElementById('error-message') || this.createErrorMessage();
        
        // Validation
        if (!password || password.trim() === '') {
            this.showInputError(passwordInput, 'Password tidak boleh kosong');
            return;
        }

        // Show loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memverifikasi...';

        // Simulate server verification delay
        setTimeout(() => {
            if (password === this.correctPassword) {
                this.handleSuccess();
            } else {
                this.handleFailedAttempt();
            }
            
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-key"></i> Masuk';
        }, 1000);
    }

    handleSuccess() {
        // Reset login attempts
        localStorage.removeItem(this.attemptsKey);
        localStorage.removeItem(this.lockoutKey);
        
        // Store authentication status
        localStorage.setItem(this.storageKey, 'true');
        localStorage.setItem(`${this.storageKey}_timestamp`, Date.now().toString());
        
        this.showSuccessMessage();
        
        // Delay before granting access
        setTimeout(() => {
            this.grantAccess();
        }, 1500);
    }

    handleFailedAttempt() {
        // Get current attempts
        let attempts = parseInt(localStorage.getItem(this.attemptsKey)) || 0;
        attempts++;
        
        // Update attempts counter
        localStorage.setItem(this.attemptsKey, attempts.toString());
        
        const remainingAttempts = this.maxAttempts - attempts;
        
        if (attempts >= this.maxAttempts) {
            // Lockout user
            const lockoutUntil = Date.now() + this.lockoutTime;
            localStorage.setItem(this.lockoutKey, lockoutUntil.toString());
            this.showLockoutMessage();
        } else {
            // Show error message with remaining attempts
            let errorMessage = `Password salah!`;
            if (remainingAttempts > 0) {
                errorMessage += ` Percobaan tersisa: ${remainingAttempts}`;
            }
            this.handleError(errorMessage);
        }
    }

    handleError(message) {
        const errorMessage = document.getElementById('error-message') || this.createErrorMessage();
        errorMessage.innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            <span>${message}</span>
        `;
        errorMessage.style.display = 'block';
        
        // Shake animation for wrong password
        const passwordInput = document.getElementById('password-input');
        this.showInputError(passwordInput);
        
        // Clear password field and refocus
        setTimeout(() => {
            if (passwordInput) {
                passwordInput.value = '';
                passwordInput.focus();
            }
        }, 500);
    }

    createErrorMessage() {
        let errorDiv = document.getElementById('error-message');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.id = 'error-message';
            errorDiv.className = 'error-message';
            const passwordForm = document.getElementById('password-form');
            if (passwordForm) {
                passwordForm.insertBefore(errorDiv, passwordForm.firstChild);
            }
        }
        return errorDiv;
    }

    showInputError(inputElement, message = '') {
        if (inputElement) {
            inputElement.style.borderColor = '#fc8181';
            inputElement.style.animation = 'shake 0.5s ease-in-out';
            
            // Remove animation after it completes
            setTimeout(() => {
                inputElement.style.animation = '';
            }, 500);
            
            // Show tooltip if message provided
            if (message) {
                this.showTooltip(inputElement, message);
            }
        }
    }

    clearInputError(inputElement) {
        if (inputElement) {
            inputElement.style.borderColor = '#4a5568';
            this.hideTooltip(inputElement);
        }
    }

    showTooltip(element, message) {
        let tooltip = element.parentNode.querySelector('.input-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.className = 'input-tooltip';
            element.parentNode.style.position = 'relative';
            element.parentNode.appendChild(tooltip);
        }
        tooltip.textContent = message;
        tooltip.style.display = 'block';
    }

    hideTooltip(element) {
        const tooltip = element.parentNode.querySelector('.input-tooltip');
        if (tooltip) {
            tooltip.style.display = 'none';
        }
    }

    showSuccessMessage() {
        const successDiv = document.createElement('div');
        successDiv.id = 'success-message';
        successDiv.className = 'success-message-password';
        successDiv.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>Password benar! Mengarahkan ke sistem...</span>
        `;
        const passwordForm = document.getElementById('password-form');
        if (passwordForm) {
            passwordForm.insertBefore(successDiv, passwordForm.firstChild);
        }
    }

    hideMessages() {
        const errorMessage = document.getElementById('error-message');
        const successMessage = document.getElementById('success-message');
        
        if (errorMessage) errorMessage.style.display = 'none';
        if (successMessage) successMessage.style.display = 'none';
    }

    showPasswordScreen() {
        const passwordProtection = document.getElementById('password-protection');
        const mainContent = document.getElementById('main-content');
        
        if (passwordProtection) passwordProtection.style.display = 'flex';
        if (mainContent) mainContent.style.display = 'none';
        
        // Re-enable form elements if they were disabled
        const passwordInput = document.getElementById('password-input');
        const submitBtn = document.getElementById('password-submit');
        if (passwordInput) passwordInput.disabled = false;
        if (submitBtn) submitBtn.disabled = false;
    }

    grantAccess() {
        const passwordProtection = document.getElementById('password-protection');
        const mainContent = document.getElementById('main-content');
        
        if (passwordProtection) passwordProtection.style.display = 'none';
        if (mainContent) mainContent.style.display = 'block';
        
        // Initialize main application
        if (typeof initApp === 'function') {
            initApp();
        }
        
        // Dispatch custom event for other components
        window.dispatchEvent(new CustomEvent('authSuccess'));
    }

    // Method to change password
    setPassword(newPassword) {
        if (!newPassword || newPassword.length < 4) {
            throw new Error('Password harus minimal 4 karakter');
        }
        
        if (newPassword === this.correctPassword) {
            throw new Error('Password baru harus berbeda dengan password saat ini');
        }
        
        this.correctPassword = newPassword;
        
        // Log password change (for debugging)
        console.log('Password berhasil diubah');
        return true;
    }

    // Method to logout
    logout() {
        // Clear authentication
        localStorage.removeItem(this.storageKey);
        localStorage.removeItem(`${this.storageKey}_timestamp`);
        
        // Show logout message
        this.showLogoutMessage();
        
        // Return to password screen after delay
        setTimeout(() => {
            this.showPasswordScreen();
            this.hideMessages();
            
            // Clear password field
            const passwordInput = document.getElementById('password-input');
            if (passwordInput) {
                passwordInput.value = '';
                passwordInput.focus();
            }
        }, 1000);
    }

    showLogoutMessage() {
        const successDiv = document.createElement('div');
        successDiv.id = 'success-message';
        successDiv.className = 'success-message-password';
        successDiv.innerHTML = `
            <i class="fas fa-sign-out-alt"></i>
            <span>Berhasil logout! Mengarahkan ke login...</span>
        `;
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.appendChild(successDiv);
            setTimeout(() => {
                successDiv.remove();
            }, 3000);
        }
    }

    // Method to get login statistics (for admin)
    getLoginStats() {
        const attempts = parseInt(localStorage.getItem(this.attemptsKey)) || 0;
        const lastLogin = localStorage.getItem(`${this.storageKey}_timestamp`);
        
        return {
            totalAttempts: attempts,
            lastLogin: lastLogin ? new Date(parseInt(lastLogin)).toLocaleString() : 'Never',
            isLocked: this.checkLockoutStatus()
        };
    }

    // Method to reset login attempts (for admin)
    resetLoginAttempts() {
        localStorage.removeItem(this.attemptsKey);
        localStorage.removeItem(this.lockoutKey);
        console.log('Login attempts reset successfully');
    }

    // Method to check if user is authenticated
    isAuthenticated() {
        const isAuthenticated = localStorage.getItem(this.storageKey);
        const authTimestamp = localStorage.getItem(`${this.storageKey}_timestamp`);
        const now = Date.now();
        const twentyFourHours = 24 * 60 * 60 * 1000;

        return isAuthenticated === 'true' && 
               authTimestamp && 
               (now - parseInt(authTimestamp)) < twentyFourHours;
    }
}

// Add CSS for tooltip
const passwordStyles = document.createElement('style');
passwordStyles.textContent = `
    .input-tooltip {
        position: absolute;
        bottom: -30px;
        left: 0;
        right: 0;
        background: #fc8181;
        color: white;
        padding: 5px 10px;
        border-radius: 4px;
        font-size: 0.8rem;
        text-align: center;
        z-index: 1000;
        display: none;
        animation: fadeIn 0.3s ease;
    }
    
    .input-tooltip::after {
        content: '';
        position: absolute;
        top: -5px;
        left: 50%;
        transform: translateX(-50%);
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-bottom: 5px solid #fc8181;
    }
    
    .error-message,
    .success-message-password {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 15px 20px;
        border-radius: 12px;
        margin-bottom: 25px;
        text-align: left;
        backdrop-filter: blur(10px);
        animation: fadeIn 0.5s ease;
    }
    
    .error-message i,
    .success-message-password i {
        font-size: 1.2rem;
        flex-shrink: 0;
    }
    
    .error-message div {
        flex: 1;
    }
    
    .error-message strong {
        display: block;
        margin-bottom: 5px;
        font-size: 1rem;
    }
    
    .error-message p {
        margin: 0;
        font-size: 0.9rem;
        opacity: 0.9;
    }
    
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-8px); }
        75% { transform: translateX(8px); }
    }
`;

document.head.appendChild(passwordStyles);

// Initialize password protection when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.passwordProtection = new PasswordProtection();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PasswordProtection;
}