import { Slot, Transaction } from '../models/index.js';
import { Op } from 'sequelize';

export const getDashboardStats = async (req, res) => {
  try {
    const totalSlots = await Slot.count();

    const occupiedSlots = await Slot.count({
      where: { status: 'occupied' },
    });

    const availableSlots = await Slot.count({
      where: { status: 'available' },
    });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const transactions = await Transaction.findAll({
      where: {
        exitTime: {
          [Op.between]: [todayStart, todayEnd],
        },
      },
    });

    const todayRevenue = transactions.reduce(
      (sum, t) => sum + (t.fee || 0),
      0
    );

    return res.status(200).json({
      totalSlots,
      occupiedSlots,
      availableSlots,
      todayRevenue,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error ❌' });
  }
};