const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config.js');

class User extends Model {
    // Метод для расчёта уровня долговой нагрузки
    calculateDebtLoad() {
        const totalCredits = this.activeCredits?.reduce((sum, credit) => sum + credit.amount, 0) || 0;
        if (totalCredits > 3000000) return 'red';
        if (totalCredits > 500000) return 'yellow';
        return 'green';
    }
}

User.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    firstName: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'first_name'
    },
    lastName: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'last_name'
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: true
    },
    age: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
            min: 18,
            max: 120
        }
    },
    role: {
        type: DataTypes.ENUM('client', 'admin'),
        defaultValue: 'client'
    },
    accessLevel: {
        type: DataTypes.ENUM('basic', 'premium', 'vip'),
        defaultValue: 'basic',
        field: 'access_level'
    },
    cardType: {
        type: DataTypes.ENUM('Visa', 'MasterCard', 'MIR'),
        allowNull: true,
        field: 'card_type'
    },
    lockerNumber: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'locker_number'
    },
    isFrozen: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_frozen'
    },
    frozenUntil: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'frozen_until'
    },
    //Кредитная история
    debtLoad: {
        type: DataTypes.ENUM('green', 'yellow', 'red'),
        defaultValue: 'green',
        field: 'debt_load',
        
    },
    //Есть ли вклад
    hasDeposit: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'has_deposit',
    },
    //Есть ли карта
    hasDebitCard: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'has_debit_card',
    },
    //Крединый рейтинг
    creditScore: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 700,
        field: 'credit_score',
    }
}, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: false,

    hooks: {
        beforeCreate: async (user) => {
            console.log(`Создание пользователя: ${user.email}`);
        }
    }
});

module.exports = { User };