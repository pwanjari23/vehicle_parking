import Slot from './Slot.js';
import Vehicle from './Vehicle.js';
import Transaction from './Transaction.js';
import User from './User.js';
import Area from './Area.js';

Slot.hasMany(Transaction);
Transaction.belongsTo(Slot);

Vehicle.hasMany(Transaction);
Transaction.belongsTo(Vehicle);

Area.hasMany(Slot, { foreignKey: 'section', sourceKey: 'name' });
Slot.belongsTo(Area, { foreignKey: 'section', targetKey: 'name' });

export { Slot, Vehicle, Transaction, User, Area };