import { Slot, Transaction, Vehicle } from '../models/index.js';

export const getAllSlots = async (req, res) => {
  try {
    const { section } = req.query;
    const whereClause = section ? { section } : {};

    const slots = await Slot.findAll({
      where: whereClause,
      include: [
        {
          model: Transaction,
          where: { exitTime: null },
          required: false, 
          include: [Vehicle],
        },
      ],
      order: [['slotNumber', 'ASC']],
    });

    const formattedSlots = slots.map((slot) => {
      const activeTransaction = slot.Transactions && slot.Transactions.length > 0 ? slot.Transactions[0] : null;

      return {
        id: slot.id,
        slotNumber: slot.slotNumber,
        status: slot.status,
        type: slot.type,
        section: slot.section,
        vehicleNumber: activeTransaction
          ? activeTransaction.Vehicle?.vehicleNumber
          : null,
        entryTime: activeTransaction
          ? activeTransaction.entryTime
          : null,
      };
    });

    res.status(200).json(formattedSlots);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error ❌' });
  }
};