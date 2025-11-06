// Settings Management
class SettingsManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        const settingsToggle = document.getElementById('settings-toggle');
        const settingsMenu = document.getElementById('settings-menu');
        const changePasswordBtn = document.getElementById('change-password-btn');
        const clearDataBtn = document.getElementById('clear-data-btn');
        const logoutBtn = document.getElementById('logout-btn');
        const changePasswordModal = document.getElementById('change-password-modal');
        const closeModal = document.querySelector('.close-modal');
        const cancelPasswordChange = document.getElementById('cancel-password-change');
        const changePasswordForm = document.getElementById('change-password-form');

        // Toggle settings menu
        settingsToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            settingsMenu.classList.toggle('show');
        });

        // Close settings menu when clicking outside
        document.addEventListener('click', () => {
            settingsMenu.classList.remove('show');
        });

        // Change password
        changePasswordBtn.addEventListener('click', () => {
            this.showChangePasswordModal();
            settingsMenu.classList.remove('show');
        });

        // Clear local data
        clearDataBtn.addEventListener('click', () => {
            this.clearLocalData();
            settingsMenu.classList.remove('show');
        });

        // Logout
        logoutBtn.addEventListener('click', () => {
            this.logout();
            settingsMenu.classList.remove('show');
        });

        // Modal events
        closeModal.addEventListener('click', () => {
            this.hideChangePasswordModal();
        });

        cancelPasswordChange.addEventListener('click', () => {
            this.hideChangePasswordModal();
        });

        // Close modal when clicking outside
        changePasswordModal.addEventListener('click', (e) => {
            if (e.target === changePasswordModal) {
                this.hideChangePasswordModal();
            }
        });

        // Change password form
        changePasswordForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handlePasswordChange();
        });
    }

    showChangePasswordModal() {
        const modal = document.getElementById('change-password-modal');
        modal.classList.add('show');
        document.getElementById('current-password').focus();
        
        // Clear form
        document.getElementById('change-password-form').reset();
        this.hideModalMessage();
    }

    hideChangePasswordModal() {
        const modal = document.getElementById('change-password-modal');
        modal.classList.remove('show');
        this.hideModalMessage();
    }

    hideModalMessage() {
        const message = document.getElementById('modal-message');
        if (message) {
            message.style.display = 'none';
        }
    }

    showModalMessage(text, type = 'success') {
        let message = document.getElementById('modal-message');
        if (!message) {
            message = document.createElement('div');
            message.id = 'modal-message';
            message.className = `modal-message ${type}`;
            document.querySelector('.modal-body').prepend(message);
        }
        message.textContent = text;
        message.className = `modal-message ${type}`;
        message.style.display = 'block';
    }

    async handlePasswordChange() {
        const currentPassword = document.getElementById('current-password').value;
        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        // Validation
        if (!currentPassword || !newPassword || !confirmPassword) {
            this.showModalMessage('Semua field harus diisi!', 'error');
            return;
        }

        if (newPassword !== confirmPassword) {
            this.showModalMessage('Password baru tidak cocok!', 'error');
            return;
        }

        if (newPassword.length < 4) {
            this.showModalMessage('Password minimal 4 karakter!', 'error');
            return;
        }

        // Check current password
        if (currentPassword !== window.passwordProtection.correctPassword) {
            this.showModalMessage('Password saat ini salah!', 'error');
            return;
        }

        // Change password
        try {
            window.passwordProtection.setPassword(newPassword);
            this.showModalMessage('Password berhasil diubah!', 'success');
            
            // Clear form and close modal after success
            setTimeout(() => {
                this.hideChangePasswordModal();
            }, 2000);
        } catch (error) {
            this.showModalMessage('Gagal mengubah password!', 'error');
        }
    }

    clearLocalData() {
        if (confirm('Apakah Anda yakin ingin menghapus semua data lokal?\\n\\nIni akan menghapus:\\n• Konfigurasi repository\\n• Status login\\n• Pengaturan yang disimpan\\n\\nData di GitHub tidak akan terpengaruh.')) {
            try {
                // Clear all local storage
                localStorage.removeItem('github_repo_config');
                localStorage.removeItem('evelyne_authenticated');
                localStorage.removeItem('evelyne_authenticated_timestamp');
                
                // Show success message
                alert('Data lokal berhasil dihapus!\\nHalaman akan dimuat ulang.');
                
                // Reload page
                setTimeout(() => {
                    location.reload();
                }, 1000);
            } catch (error) {
                alert('Gagal menghapus data lokal!');
            }
        }
    }

    logout() {
        if (confirm('Apakah Anda yakin ingin logout?')) {
            if (window.passwordProtection && typeof window.passwordProtection.logout === 'function') {
                window.passwordProtection.logout();
            } else {
                // Fallback logout
                localStorage.removeItem('evelyne_authenticated');
                localStorage.removeItem('evelyne_authenticated_timestamp');
                location.reload();
            }
        }
    }
}

// Initialize settings manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.settingsManager = new SettingsManager();
});