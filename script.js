document.addEventListener('DOMContentLoaded', function() {
    // Load konfigurasi
    const CONFIG = loadConfig();
    
    const form = document.getElementById('whatsapp-form');
    const deleteForm = document.getElementById('delete-form');
    const resultCard = document.getElementById('result-card');
    const saveConfigBtn = document.getElementById('save-config-btn');
    const testConnectionBtn = document.getElementById('test-connection-btn');
    const connectionStatus = document.getElementById('connection-status');
    const databaseView = document.getElementById('database-view');
    const refreshDbBtn = document.getElementById('refresh-db-btn');
    const exportDbBtn = document.getElementById('export-db-btn');

    // Initialize
    updateRepoInfo();
    testConnection();
    loadDatabase();

    // Handle form submission (Tambah)
    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const phone = document.getElementById('phone').value.trim();
        
        // Validasi nomor telepon
        if (!isValidPhoneNumber(phone)) {
            alert('Format nomor WhatsApp tidak valid. Gunakan format: 628123456789 (tanpa + atau 0)');
            return;
        }

        // Disable form selama proses
        const submitBtn = document.getElementById('submit-btn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Menambahkan ke GitHub...';

        try {
            // Add to GitHub
            const result = await githubAPI.addWhatsAppNumber(
                CONFIG.REPO_OWNER,
                CONFIG.REPO_NAME,
                CONFIG.FILE_PATH,
                phone
            );

            if (result.success) {
                // Tampilkan hasil
                document.getElementById('display-phone').textContent = phone;
                document.getElementById('display-link').textContent = result.data.whatsapp_link;
                document.getElementById('display-repo').textContent = `${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}`;
                document.getElementById('display-file').textContent = CONFIG.FILE_PATH;
                
                resultCard.style.display = 'block';
                form.reset();
                
                // Reload database
                loadDatabase();
                
                // Scroll ke hasil
                resultCard.scrollIntoView({ behavior: 'smooth' });
            } else {
                alert(`Gagal menambahkan ke GitHub: ${result.error}`);
            }
        } catch (error) {
            alert(`Error: ${error.message}`);
        } finally {
            // Enable form kembali
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fab fa-whatsapp"></i> Tambah ke Database GitHub';
        }
    });

    // Handle delete form submission (Hapus)
    deleteForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const phone = document.getElementById('delete-phone').value.trim();
        
        if (!isValidPhoneNumber(phone)) {
            alert('Format nomor WhatsApp tidak valid. Gunakan format: 628123456789 (tanpa + atau 0)');
            return;
        }

        if (!confirm(`Apakah Anda yakin ingin menghapus nomor ${phone} dari database?`)) {
            return;
        }

        // Disable form selama proses
        const deleteBtn = document.getElementById('delete-btn');
        deleteBtn.disabled = true;
        deleteBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Menghapus dari GitHub...';

        try {
            // Delete from GitHub
            const result = await githubAPI.deleteWhatsAppNumber(
                CONFIG.REPO_OWNER,
                CONFIG.REPO_NAME,
                CONFIG.FILE_PATH,
                phone
            );

            if (result.success) {
                alert(`Nomor ${phone} berhasil dihapus dari database!`);
                deleteForm.reset();
                loadDatabase();
            } else {
                alert(`Gagal menghapus dari GitHub: ${result.error}`);
            }
        } catch (error) {
            alert(`Error: ${error.message}`);
        } finally {
            // Enable form kembali
            deleteBtn.disabled = false;
            deleteBtn.innerHTML = '<i class="fas fa-trash"></i> Hapus dari Database';
        }
    });

    // Contoh nomor WhatsApp click handler
    document.querySelectorAll('.example-item').forEach(item => {
        item.addEventListener('click', function() {
            const phone = this.getAttribute('data-phone');
            document.getElementById('phone').value = phone;
        });
    });

    // Handle save configuration
    saveConfigBtn.addEventListener('click', function() {
        const repoOwner = document.getElementById('repo-owner').value.trim();
        const repoName = document.getElementById('repo-name').value.trim();
        const filePath = document.getElementById('file-path').value.trim();
        
        if (!isValidRepoConfig(repoOwner, repoName)) {
            alert('Format repository tidak valid. Gunakan hanya huruf, angka, dash, dan underscore.');
            return;
        }

        if (!filePath) {
            alert('Path file tidak boleh kosong');
            return;
        }

        saveConfig(repoOwner, repoName, filePath);
        updateRepoInfo();
        testConnection();
        loadDatabase();
        
        alert('Konfigurasi repository berhasil disimpan!');
    });

    // Handle test connection
    testConnectionBtn.addEventListener('click', function() {
        testConnection();
    });

    // Refresh database
    refreshDbBtn.addEventListener('click', function() {
        loadDatabase();
    });

    // Export database
    exportDbBtn.addEventListener('click', function() {
        exportDatabase();
    });

    // Update repository info di UI
    function updateRepoInfo() {
        document.getElementById('current-repo').textContent = `${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}`;
        document.getElementById('repo-owner').value = CONFIG.REPO_OWNER;
        document.getElementById('repo-name').value = CONFIG.REPO_NAME;
        document.getElementById('file-path').value = CONFIG.FILE_PATH;
        document.getElementById('db-path').textContent = `${CONFIG.FILE_PATH} di ${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}`;
    }

    // Test GitHub connection
    async function testConnection() {
        connectionStatus.innerHTML = '<p class="status-loading">⏳ Menguji koneksi...</p>';
        testConnectionBtn.disabled = true;

        const result = await githubAPI.testConnection(CONFIG.REPO_OWNER, CONFIG.REPO_NAME);

        if (result.success) {
            connectionStatus.innerHTML = `
                <p class="status-connected">✅ Terhubung ke GitHub</p>
                <p><strong>Repository:</strong> ${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}</p>
                <p><strong>File:</strong> ${CONFIG.FILE_PATH}</p>
            `;
        } else {
            connectionStatus.innerHTML = `<p class="status-error">❌ ${result.error}</p>`;
        }

        testConnectionBtn.disabled = false;
    }

    // Load database dari GitHub
    async function loadDatabase() {
        try {
            databaseView.innerHTML = '<p>Memuat data dari database...</p>';
            
            const result = await githubAPI.getFile(CONFIG.REPO_OWNER, CONFIG.REPO_NAME, CONFIG.FILE_PATH);
            
            if (!result.success) {
                databaseView.innerHTML = `<p class="status-error">Error: ${result.error}</p>`;
                return;
            }

            const data = result.data || [];

            if (data.length === 0) {
                databaseView.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-database"></i>
                        <p>Database kosong untuk repository <strong>${CONFIG.REPO_OWNER}/${CONFIG.REPO_NAME}</strong></p>
                        <p>Tambahkan nomor WhatsApp pertama Anda!</p>
                    </div>
                `;
                return;
            }

            let html = `<div class="db-stats">📱 ${data.length} Nomor WhatsApp Terdaftar</div>`;
            
            data.forEach(item => {
                html += `
                    <div class="db-item">
                        <div class="db-item-content">
                            <div class="phone">${item.phone}</div>
                            <div class="whatsapp-link">
                                <a href="${item.whatsapp_link}" target="_blank">${item.whatsapp_link}</a>
                            </div>
                            <div class="timestamp">Ditambahkan: ${new Date(item.timestamp).toLocaleString('id-ID')}</div>
                        </div>
                        <div class="db-item-actions">
                            <button class="delete-item-btn" data-phone="${item.phone}">
                                <i class="fas fa-trash"></i> Hapus
                            </button>
                        </div>
                    </div>
                `;
            });
            
            databaseView.innerHTML = html;

            // Add event listeners untuk delete buttons
            document.querySelectorAll('.delete-item-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const phone = this.getAttribute('data-phone');
                    if (confirm(`Hapus nomor ${phone} dari database?`)) {
                        deleteNumber(phone);
                    }
                });
            });

        } catch (error) {
            databaseView.innerHTML = `<p class="status-error">Error memuat database: ${error.message}</p>`;
        }
    }

    // Delete number function
    async function deleteNumber(phone) {
        try {
            const result = await githubAPI.deleteWhatsAppNumber(
                CONFIG.REPO_OWNER,
                CONFIG.REPO_NAME,
                CONFIG.FILE_PATH,
                phone
            );

            if (result.success) {
                alert(`Nomor ${phone} berhasil dihapus!`);
                loadDatabase();
            } else {
                alert(`Gagal menghapus: ${result.error}`);
            }
        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    }

    // Export database
    async function exportDatabase() {
        try {
            const result = await githubAPI.getFile(CONFIG.REPO_OWNER, CONFIG.REPO_NAME, CONFIG.FILE_PATH);
            
            if (!result.success) {
                alert('Gagal mengambil data untuk export');
                return;
            }

            const data = result.data || [];
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `whatsapp-numbers-${CONFIG.REPO_OWNER}-${CONFIG.REPO_NAME}.json`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            alert(`Error export: ${error.message}`);
        }
    }

    // Validasi nomor telepon
    function isValidPhoneNumber(phone) {
        const phoneRegex = /^62\d{9,12}$/;
        return phoneRegex.test(phone);
    }

    // Tombol aksi di result card
    document.getElementById('view-github-btn').addEventListener('click', function() {
        const fileURL = githubAPI.getFileURL(CONFIG.REPO_OWNER, CONFIG.REPO_NAME, CONFIG.FILE_PATH);
        window.open(fileURL, '_blank');
    });

    document.getElementById('test-btn').addEventListener('click', function() {
        const link = document.getElementById('display-link').textContent;
        window.open(link, '_blank');
    });

    // Validasi real-time untuk input nomor telepon
    const phoneInput = document.getElementById('phone');
    const deletePhoneInput = document.getElementById('delete-phone');
    
    phoneInput.addEventListener('input', function() {
        const phone = phoneInput.value.trim();
        phoneInput.style.borderColor = phone && !isValidPhoneNumber(phone) ? '#e53e3e' : '#4a5568';
    });

    deletePhoneInput.addEventListener('input', function() {
        const phone = deletePhoneInput.value.trim();
        deletePhoneInput.style.borderColor = phone && !isValidPhoneNumber(phone) ? '#e53e3e' : '#4a5568';
    });
});