//Модель сотрудника
const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config');

class Employee extends Model {

  get fullName() {
    return `${this.firstName} ${this.lastName}`;
  }

  static async findBySpecialization(specialization) {
    return this.findAll({
      where: {
        specialization: {
          [sequelize.Op.contains]: [specialization]
        }
      }
    });
  }

  // Метод для получения всех риск-менеджеров
  static async findRiskManagers() {
    return this.findAll({
      where: {
        isRiskManager: true
      }
    });
  }
}

Employee.init({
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
  position: {
    type: DataTypes.STRING,
    allowNull: false
  },
  specialization: {
    type: DataTypes.STRING,
    allowNull: false
  },
  experience: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0,
      max: 50
    }
  },
  gender: {
    type: DataTypes.ENUM('male', 'female'),
    allowNull: true
  },
  workDays: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    field: 'work_days'
  },
  // === НОВОЕ ПОЛЕ ДЛЯ РОЛИ ===
  isRiskManager: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_risk_manager',
    comment: 'Является ли риск-менеджером'
  }
}, {
  sequelize,
  modelName: 'Employee',
  tableName: 'employees',
  timestamps: false
});

module.exports = { Employee };