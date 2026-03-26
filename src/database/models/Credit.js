//Модель кредита
const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config.js');

class Credit extends Model {}

Credit.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id',
        references: {
            model: 'users',
            key: 'id'
        }
    },
    riskManagerId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'risk_manager_id',
        references: {
            model: 'employees',
            key: 'id'
        }
    },
    type: {
        type: DataTypes.ENUM('consumer', 'mortgage', 'auto', 'creditLine'),
        allowNull: false
    },
    amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
    },
    startDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: 'start_date'
    },
    term: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    monthlyPayment: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: true,
        field: 'monthly_payment'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    }
}, {
    sequelize,
    modelName: 'Credit',
    tableName: 'credits',
    timestamps: false
});

module.exports = { Credit };