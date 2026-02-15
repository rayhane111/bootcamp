const fs = require('fs').promises;
const path = require('path');

class Storage {
    constructor(filename) {
        this.filePath = path.join(__dirname, '../../data', filename);
    }

    async read() {
        try {
            const data = await fs.readFile(this.filePath, 'utf-8');
            return JSON.parse(data || '[]'); // Handle empty file content
        } catch (error) {
            if (error.code === 'ENOENT') {
                await this.write([]);
                return [];
            }
            throw error;
        }
    }

    async write(data) {
        await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
    }
}

module.exports = Storage;
