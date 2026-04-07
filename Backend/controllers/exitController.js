import { Slot, Vehicle, Transaction, Area } from '../models/index.js';
import sequelize from '../config/db.js';

export const vehicleExit = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { vehicleNumber } = req.body;
    const sanitizedVNo = vehicleNumber?.trim().toUpperCase();

    if (!sanitizedVNo) {
      await t.rollback();
      return res.status(400).json({ message: 'Vehicle number is required' });
    }

    const vehicle = await Vehicle.findOne({ where: { vehicleNumber: sanitizedVNo } });
    if (!vehicle) {
      await t.rollback();
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const transaction = await Transaction.findOne({
      where: {
        VehicleId: vehicle.id,
        exitTime: null,
      },
      include: [{ model: Slot, include: [Area] }],
      transaction: t
    });

    if (!transaction) {
      await t.rollback();
      return res.status(400).json({ message: 'No active parking session found for this vehicle.' });
    }

    const slot = transaction.Slot;
    if (!slot) {
      await t.rollback();
      return res.status(500).json({ message: 'Slot information missing' });
    }

    const exitTime = new Date();
    const entryTime = new Date(transaction.entryTime);
    const diffMs = exitTime - entryTime;
    
    const totalMins = Math.floor(diffMs / 60000);
    const durationHours = Math.floor(totalMins / 60);
    const durationMins = totalMins % 60;
    
    const fractionalHours = diffMs / (1000 * 60 * 60);
    const rate = slot.type === '4W' ? slot.Area?.rate4W : slot.Area?.rate2W;
    const finalFee = Math.max(Number((fractionalHours * (rate || 20)).toFixed(2)), 5);

    transaction.exitTime = exitTime;
    transaction.fee = finalFee;
    transaction.paymentMode = 'Cash';
    transaction.paymentStatus = 'paid';
    await transaction.save({ transaction: t });

    slot.status = 'available';
    await slot.save({ transaction: t });

    await t.commit();

    return res.status(200).json({
      message: 'Vehicle exited successfully',
      data: {
        id: transaction.id,
        vehicle: vehicle.vehicleNumber,
        slot: slot.slotNumber,
        fee: finalFee,
        exitTime,
        durationHours,
        durationMins
      },
    });
  } catch (error) {
    if (t) await t.rollback();
    console.error('Exit Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};


export const getCheckoutQuote = async (req, res) => {
  try {
    const { vehicleNumber } = req.params;
    const sanitizedVNo = vehicleNumber?.trim().toUpperCase();
    console.log(`Backend: Checkout quote requested for vehicle [${sanitizedVNo}]`);

    if (!sanitizedVNo) {
      return res.status(400).json({ message: 'Vehicle number is required' });
    }

    const vehicle = await Vehicle.findOne({ where: { vehicleNumber: sanitizedVNo } });
    if (!vehicle) {
      console.warn(`Backend: No vehicle record found for [${vehicleNumber}]`);
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const transaction = await Transaction.findOne({
      where: {
        VehicleId: vehicle.id,
        exitTime: null,
      },
      include: [{ model: Slot, include: [Area] }],
    });

    if (!transaction) {
      console.warn(`Backend: No active parking transaction found for vehicle ID [${vehicle.id}] (${vehicleNumber})`);
      return res.status(404).json({ message: 'No active parking session found for this vehicle.' });
    }

    const slot = transaction.Slot;
    if (!slot) {
      console.error(`Backend: Active transaction [${transaction.id}] is missing a Slot record or Slot is not loaded.`);
      return res.status(500).json({ message: 'Slot information missing' });
    }

    const now = new Date();
    const entryTime = new Date(transaction.entryTime);
    const diffMs = now - entryTime;
    

    const totalMins = Math.floor(diffMs / 60000);
    const durationHours = Math.floor(totalMins / 60);
    const durationMins = totalMins % 60;
    
    const fractionalHours = diffMs / (1000 * 60 * 60);
    const rate = slot.type === '4W' ? slot.Area?.rate4W : slot.Area?.rate2W;
    const currentFee = Math.max(Number((fractionalHours * (rate || 20)).toFixed(2)), 5);

    return res.status(200).json({
      data: {
        vehicle: vehicle.vehicleNumber,
        slot: slot.slotNumber,
        type: slot.type,
        section: slot.section,
        entryTime,
        currentTime: now,
        fee: currentFee,
        durationHours,
        durationMins,
        durationMs: diffMs
      },
    });
  } catch (error) {
    console.error('Quote Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};