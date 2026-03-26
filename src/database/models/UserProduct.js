const { Model, DataTypes } = require('sequelize');
const { sequelize } = require('../config');

  class UserProduct extends Model {
  }

  UserProduct.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    product_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'products',
        key: 'id'
      }
    },
    startDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'start_date'
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'end_date'
    },
    status: {
      type: DataTypes.ENUM('active', 'closed', 'frozen'),
      defaultValue: 'active'
    },
    accountNumber: {
      type: DataTypes.STRING,
      field: 'account_number',
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'UserProduct',
    tableName: 'user_products',
    timestamps: false,

  });


module.exports = {UserProduct}