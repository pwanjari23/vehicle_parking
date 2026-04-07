import { Slot, Vehicle, Transaction } from '../models/index.js';

export const vehicleEntry = async (req, res) => {
  try {
    const { vehicleNumber, type, slotId } = req.body;
    
    let slot;
    if (slotId) {
       slot = await Slot.findOne({ where: { id: slotId, status: 'available' } });
       if (!slot) return res.status(400).json({ message: 'Requested slot is not available' });
    } else {
       slot = await Slot.findOne({ where: { status: 'available', type } });
       if (!slot) return res.status(400).json({ message: 'No slots available for this type' });
    }

    let vehicle = await Vehicle.findOne({ where: { vehicleNumber } });
    if (!vehicle) {
       vehicle = await Vehicle.create({ vehicleNumber, vehicleType: type });
    } else {
       vehicle.vehicleType = type;
       await vehicle.save();
    }
    
    const transaction = await Transaction.create({
      entryTime: new Date(),
      SlotId: slot.id,
      VehicleId: vehicle.id,
    });

    slot.status = 'occupied';
    await slot.save();

    return res.status(201).json({
      message: 'Vehicle parked successfully',
      data: { slot, transaction, vehicle }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};