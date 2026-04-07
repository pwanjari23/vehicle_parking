import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Slot = sequelize.define('Slot', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  slotNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  status: {
    type: DataTypes.ENUM('available', 'occupied'),
    defaultValue: 'available',
  },
  type: {
    type: DataTypes.ENUM('2W', '4W'),
    defaultValue: '4W',
  },
  section: {
    type: DataTypes.STRING,
    defaultValue: 'Zone A',
  }
});

export default Slot;