// GitHub API Service
class GitHubAPI {
    constructor() {
        // Token diambil langsung dari CONFIG
        this.token = CONFIG.GITHUB_TOKEN;
        this.baseURL = 'https://api.github.com';
    }

    getHeaders() {
        return {
            'Authorization': `token ${this.token}`,
            'Accept': 'application/vnd.github.v3+json',
            'Content-Type': 'application/json'
        };
    }

    async testConnection(owner, repo) {
        try {
            if (!this.token || this.token === 'ghp_xxxxxxxxxxxxxxxxxxxx') {
                throw new Error('Token GitHub belum dikonfigurasi. Edit file config.js');
            }

            const response = await fetch(`${this.baseURL}/repos/${owner}/${repo}`, {
                headers: this.getHeaders()
            });

            if (response.status === 401) {
                throw new Error('Token tidak valid');
            }

            if (response.status === 404) {
                throw new Error('Repository tidak ditemukan');
            }

            if (!response.ok) {
                throw new Error(`Error: ${response.status}`);
            }

            const data = await response.json();
            return {
                success: true,
                data: data
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async getFile(owner, repo, filePath) {
        try {
            const response = await fetch(`${this.baseURL}/repos/${owner}/${repo}/contents/${filePath}`, {
                headers: this.getHeaders()
            });

            if (response.status === 404) {
                return { success: true, data: null }; // File doesn't exist yet
            }

            if (!response.ok) {
                throw new Error(`Gagal mengambil file: ${response.status}`);
            }

            const data = await response.json();
            // Decode base64 content
            const content = atob(data.content);
            return {
                success: true,
                data: JSON.parse(content),
                sha: data.sha
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async createOrUpdateFile(owner, repo, filePath, content, sha = null) {
        try {
            const message = sha ? 'Update WhatsApp numbers' : 'Add WhatsApp number';
            const encodedContent = btoa(JSON.stringify(content, null, 2));

            const body = {
                message: message,
                content: encodedContent,
                branch: 'main'
            };

            if (sha) {
                body.sha = sha;
            }

            const response = await fetch(`${this.baseURL}/repos/${owner}/${repo}/contents/${filePath}`, {
                method: 'PUT',
                headers: this.getHeaders(),
                body: JSON.stringify(body)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `Error: ${response.status}`);
            }

            const data = await response.json();
            return {
                success: true,
                data: data
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async addWhatsAppNumber(owner, repo, filePath, phoneNumber) {
        try {
            // Get existing file
            const fileResult = await this.getFile(owner, repo, filePath);
            
            if (!fileResult.success) {
                throw new Error(fileResult.error);
            }

            const whatsappLink = `https://wa.me/${phoneNumber}`;
            const newEntry = {
                phone: phoneNumber,
                whatsapp_link: whatsappLink,
                timestamp: new Date().toISOString(),
                id: Date.now()
            };

            let existingData = fileResult.data || [];
            let sha = fileResult.sha;

            // Check for duplicates
            if (existingData.some(item => item.phone === phoneNumber)) {
                throw new Error('Nomor WhatsApp sudah terdaftar');
            }

            // Add new entry
            existingData.push(newEntry);

            // Update file
            const updateResult = await this.createOrUpdateFile(owner, repo, filePath, existingData, sha);
            
            if (!updateResult.success) {
                throw new Error(updateResult.error);
            }

            return {
                success: true,
                data: newEntry,
                commit: updateResult.data.commit
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async deleteWhatsAppNumber(owner, repo, filePath, phoneNumber) {
        try {
            // Get existing file
            const fileResult = await this.getFile(owner, repo, filePath);
            
            if (!fileResult.success) {
                throw new Error(fileResult.error);
            }

            let existingData = fileResult.data || [];
            let sha = fileResult.sha;

            if (!existingData.length) {
                throw new Error('Database kosong');
            }

            // Find and remove the number
            const initialLength = existingData.length;
            existingData = existingData.filter(item => item.phone !== phoneNumber);

            if (existingData.length === initialLength) {
                throw new Error('Nomor WhatsApp tidak ditemukan di database');
            }

            // Update file
            const updateResult = await this.createOrUpdateFile(owner, repo, filePath, existingData, sha);
            
            if (!updateResult.success) {
                throw new Error(updateResult.error);
            }

            return {
                success: true,
                deletedNumber: phoneNumber,
                commit: updateResult.data.commit
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    getFileURL(owner, repo, filePath) {
        return `https://github.com/${owner}/${repo}/blob/main/${filePath}`;
    }

    getRawFileURL(owner, repo, filePath) {
        return `https://raw.githubusercontent.com/${owner}/${repo}/main/${filePath}`;
    }
}

// Create global instance
const githubAPI = new GitHubAPI();