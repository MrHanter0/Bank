const Sequelize = require("sequelize");

//Подключение к бд
const sequelize = new Sequelize({
  database: "Bank",
  dialect: 'postgres',
  port: 5432,
  username: 'postgres',
  password: '4x24oqwpH',
  models: [__dirname + '/models'],
});

//Связи
const relations = (models) => {
  const { User, Employee, Product, Appointment, UserProduct, Credit } = models;


  
  // User -> Appointment (один ко многим)
  User.hasMany(Appointment, {
    foreignKey: 'userId',
    sourceKey: 'id',
    as: 'Appointments',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Employee -> Appointment (один ко многим)
  Employee.hasMany(Appointment, {
    foreignKey: 'employeeId',
    sourceKey: 'id',
    as: 'Appointments',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Appointment -> User (многие к одному)
  Appointment.belongsTo(User, {
    foreignKey: 'userId',
    targetKey: 'id',
    as: 'User',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Appointment -> Employee (многие к одному)
  Appointment.belongsTo(Employee, {
    foreignKey: 'employeeId',
    targetKey: 'id',
    as: 'Employee',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // User <-> Product (многие ко многим)
  User.belongsToMany(Product, {
    through: UserProduct,
    foreignKey: 'user_id',
    otherKey: 'product_id',
    as: 'Products'
  });

  Product.belongsToMany(User, {
    through: UserProduct,
    foreignKey: 'product_id',
    otherKey: 'user_id',
    as: 'Users'
  });

  UserProduct.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'User'
  });

  UserProduct.belongsTo(Product, {
    foreignKey: 'product_id',
    as: 'Product'
  });

  
  // User -> Credit (один ко многим: у клиента много кредитов)
  User.hasMany(Credit, {
    foreignKey: 'userId',
    sourceKey: 'id',
    as: 'Credits',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Credit -> User (многие к одному)
  Credit.belongsTo(User, {
    foreignKey: 'userId',
    targetKey: 'id',
    as: 'User',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  });

  // Employee -> Credit (один ко многим: риск-менеджер ведёт много кредитов)
  Employee.hasMany(Credit, {
    foreignKey: 'riskManagerId',
    sourceKey: 'id',
    as: 'ManagedCredits',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });

  // Credit -> Employee (многие к одному)
  Credit.belongsTo(Employee, {
    foreignKey: 'riskManagerId',
    targetKey: 'id',
    as: 'RiskManager',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  });

  console.log(' Все связи между моделями установлены');
};

module.exports = { sequelize, relations };