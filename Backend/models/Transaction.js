import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  entryTime: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  exitTime: {
    type: DataTypes.DATE,
  },
  fee: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  paymentMode: {
    type: DataTypes.ENUM('Cash', 'Online'),
    defaultValue: 'Cash',
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'paid', 'failed'),
    defaultValue: 'pending',
  },
  cashfreeOrderId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

export default Transaction;