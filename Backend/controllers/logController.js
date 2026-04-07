import { Transaction, Vehicle, Slot } from '../models/index.js';
import { Op } from 'sequelize';

export const getLogs = async (req, res) => {
  try {
    const { date } = req.query;

    let whereCondition = {};
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);

      const end = new Date(date);
      end.setHours(23, 59, 59, 999);

      whereCondition.entryTime = {
        [Op.between]: [start, end],
      };
    }

    const transactions = await Transaction.findAll({
      where: whereCondition,
      include: [Vehicle, Slot],
      order: [['createdAt', 'DESC']],
    });

    const logs = transactions.map((t) => ({
      vehicleNumber: t.Vehicle.vehicleNumber,
      slot: t.Slot.slotNumber,
      entryTime: t.entryTime,
      exitTime: t.exitTime,
      fee: t.fee,
    }));

    res.status(200).json(logs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error ❌' });
  }
};