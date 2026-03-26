const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config');

class Product extends Model {

    hasAvailableSlot() {
        return this.currentOccupancy < this.capacity;
    }

    async incrementOccupancy() {
        if (this.hasAvailableSlot()) {
            this.currentOccupancy += 1;
            await this.save();
            return true;
        }
        return false;
    }

    async decrementOccupancy() {
        if (this.currentOccupancy > 0) {
            this.currentOccupancy -= 1;
            await this.save();
            return true;
        }
        return false;
    }
}

Product.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('deposit', 'credit', 'card', 'investment'),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    interestRate: {
        type: DataTypes.FLOAT,
        allowNull: true,
        comment: "Процентная ставка",
        validate: {
            min: 0,
            max: 100
        }
    },
    minAmount: {
        type: DataTypes.FLOAT,
        allowNull: true,
        validate: {
            min: 0
        }
    },
    maxAmount: {
        type: DataTypes.FLOAT,
        allowNull: true,
        validate: {
            min: 0
        }
    },
    durationMonths: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
            min: 1,
            max: 60
        }
    },
    capacity: {
        type: DataTypes.INTEGER,
        defaultValue: 10,
        comment: "Максимальное количество клиентов, которые могут одновременно использовать этот продукт",
        validate: {
            min: 1
        }
    },
    currentOccupancy: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: "Сколько клиентов уже используют этот продукт",
        validate: {
            min: 0
        }
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    sequelize,
    modelName: 'Product',
    tableName: 'products',
    timestamps: false,

    validate: {
        amountRangeValid() {
            if (this.minAmount && this.maxAmount && this.minAmount > this.maxAmount) {
                throw new Error('Минимальная сумма не может быть больше максимальной');
            }
        },
        capacityValid() {
            if (this.currentOccupancy > this.capacity) {
                throw new Error('Текущая занятость не может превышать вместимость');
            }
        }
    }
});

module.exports = { Product }