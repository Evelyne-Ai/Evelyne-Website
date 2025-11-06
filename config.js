// Konfigurasi Repository GitHub
const CONFIG = {
    // GitHub Personal Access Token
    // Dapatkan dari: https://github.com/settings/tokens
    GITHUB_TOKEN: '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',
    
    // Repository configuration
    REPO_OWNER: 'Evelyne-Ai',
    REPO_NAME: 'Evelyne-Db',
    FILE_PATH: 'database/numbers.json'
};

// Load konfigurasi dari localStorage (jika ada)
function loadConfig() {
    const savedConfig = localStorage.getItem('github_repo_config');
    if (savedConfig) {
        try {
            const config = JSON.parse(savedConfig);
            CONFIG.REPO_OWNER = config.repoOwner || CONFIG.REPO_OWNER;
            CONFIG.REPO_NAME = config.repoName || CONFIG.REPO_NAME;
            CONFIG.FILE_PATH = config.filePath || CONFIG.FILE_PATH;
        } catch (error) {
            console.error('Error parsing saved config:', error);
            // Jika ada error parsing, gunakan default values
        }
    }
    return CONFIG;
}

// Save konfigurasi ke localStorage
function saveConfig(repoOwner, repoName, filePath) {
    // Validasi input
    if (!repoOwner || !repoName || !filePath) {
        throw new Error('Semua field konfigurasi harus diisi');
    }
    
    const config = {
        repoOwner: repoOwner.trim(),
        repoName: repoName.trim(),
        filePath: filePath.trim()
    };
    
    // Validasi format repository
    if (!isValidRepoConfig(config.repoOwner, config.repoName)) {
        throw new Error('Format repository tidak valid');
    }
    
    try {
        localStorage.setItem('github_repo_config', JSON.stringify(config));
        
        // Update config object
        CONFIG.REPO_OWNER = config.repoOwner;
        CONFIG.REPO_NAME = config.repoName;
        CONFIG.FILE_PATH = config.filePath;
        
        return CONFIG;
    } catch (error) {
        console.error('Error saving config:', error);
        throw new Error('Gagal menyimpan konfigurasi');
    }
}

// Validasi repository configuration
function isValidRepoConfig(owner, name) {
    return owner && name && 
           owner.length > 0 && 
           name.length > 0 &&
           /^[a-zA-Z0-9_-]+$/.test(owner) &&
           /^[a-zA-Z0-9_-]+$/.test(name);
}

// Initialize app after password authentication
function initApp() {
    try {
        // Load configuration
        const config = loadConfig();
        
        // Update UI dengan konfigurasi
        if (typeof updateRepoInfo === 'function') {
            updateRepoInfo();
        }
        
        // Load database
        if (typeof loadDatabase === 'function') {
            loadDatabase();
        }
        
        // Test connection
        if (typeof testConnection === 'function') {
            testConnection();
        }
        
        console.log('App initialized successfully');
    } catch (error) {
        console.error('Error initializing app:', error);
    }
}

// Export untuk penggunaan di file lain (jika menggunakan modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CONFIG,
        loadConfig,
        saveConfig,
        isValidRepoConfig,
        initApp
    };
}