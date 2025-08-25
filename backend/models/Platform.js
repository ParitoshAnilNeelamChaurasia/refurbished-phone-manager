const fs = require('fs').promises;
const path = require('path');

const dataPath = path.join(__dirname, '../data/platforms.json');

class Platform {
  static async getAll() {
    try {
      const data = await fs.readFile(dataPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      // If file doesn't exist, return default platforms
      if (error.code === 'ENOENT') {
        const defaultPlatforms = [
          {
            id: '1',
            name: 'X',
            feeStructure: { type: 'percentage', percentage: 10 },
            conditionMapping: {
              'New': 'New',
              'Good': 'Good',
              'Usable': 'Scrap',
              'Scrap': 'Scrap'
            }
          },
          {
            id: '2',
            name: 'Y',
            feeStructure: { type: 'mixed', percentage: 8, fixed: 2 },
            conditionMapping: {
              'New': '3 stars',
              'Good': '2 stars',
              'Usable': '1 star',
              'Scrap': '1 star'
            }
          },
          {
            id: '3',
            name: 'Z',
            feeStructure: { type: 'percentage', percentage: 12 },
            conditionMapping: {
              'New': 'New',
              'Good': 'As New',
              'Usable': 'Good',
              'Scrap': null // Not supported
            }
          }
        ];
        await this.saveAll(defaultPlatforms);
        return defaultPlatforms;
      }
      throw error;
    }
  }

  static async saveAll(platforms) {
    await fs.writeFile(dataPath, JSON.stringify(platforms, null, 2));
  }

  static async findById(id) {
    const platforms = await this.getAll();
    return platforms.find(platform => platform.id === id);
  }

  static async findByName(name) {
    const platforms = await this.getAll();
    return platforms.find(platform => platform.name === name);
  }

  static async update(id, platformData) {
    const platforms = await this.getAll();
    const index = platforms.findIndex(platform => platform.id === id);
    
    if (index === -1) {
      return null;
    }
    
    platforms[index] = {
      ...platforms[index],
      ...platformData
    };
    
    await this.saveAll(platforms);
    return platforms[index];
  }
}

module.exports = Platform;