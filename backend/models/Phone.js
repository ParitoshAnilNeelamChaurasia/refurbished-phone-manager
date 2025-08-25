const fs = require('fs').promises;
const path = require('path');

const dataPath = path.join(__dirname, '../data/inventory.json');

class Phone {
  static async getAll() {
    try {
      const data = await fs.readFile(dataPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      // If file doesn't exist, return empty array
      if (error.code === 'ENOENT') {
         // Create the directory if it doesn't exist
        await fs.mkdir(path.dirname(dataPath), { recursive: true });
        // Create the file with empty array
        await fs.writeFile(dataPath, '[]');
        return [];
      }
      console.error('Error reading phones data:', error);
      throw error;
    }
  }

  static async saveAll(phones) {
    try {
      // Ensure directory exists
      await fs.mkdir(path.dirname(dataPath), { recursive: true });
      await fs.writeFile(dataPath, JSON.stringify(phones, null, 2));
    } catch (error) {
      console.error('Error saving phones data:', error);
      throw error;
    }
  }

  static async findById(id) {
    const phones = await this.getAll();
    return phones.find(phone => phone.id === id);
  }

  static async create(phoneData) {
    const phones = await this.getAll();
    const newPhone = {
      id: Date.now().toString(),
      ...phoneData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    phones.push(newPhone);
    await this.saveAll(phones);
    return newPhone;
  }

  static async update(id, phoneData) {
    const phones = await this.getAll();
    const index = phones.findIndex(phone => phone.id === id);
    
    if (index === -1) {
      return null;
    }
    
    phones[index] = {
      ...phones[index],
      ...phoneData,
      updatedAt: new Date().toISOString()
    };
    
    await this.saveAll(phones);
    return phones[index];
  }

  static async delete(id) {
    const phones = await this.getAll();
    const filteredPhones = phones.filter(phone => phone.id !== id);
    
    if (filteredPhones.length === phones.length) {
      return false; // No phone was deleted
    }
    
    await this.saveAll(filteredPhones);
    return true;
  }
}

module.exports = Phone;