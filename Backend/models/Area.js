import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Area = sequelize.define('Area', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  rate2W: {
    type: DataTypes.INTEGER,
    defaultValue: 20,
  },
  rate4W: {
    type: DataTypes.INTEGER,
    defaultValue: 40,
  },
});

export default Area;
