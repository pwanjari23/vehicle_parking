import { Transaction, Slot, Vehicle } from '../models/index.js';

export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      include: [
        { model: Slot },
        { model: Vehicle },
      ],
      order: [['createdAt', 'DESC']],
    });

    const formattedTransactions = transactions.map(t => ({
      id: t.id,
      entryTime: t.entryTime,
      exitTime: t.exitTime,
      fee: t.fee,
      paymentMode: t.paymentMode || 'Cash',
      paymentStatus: t.paymentStatus || 'pending',
      cashfreeOrderId: t.cashfreeOrderId || null,
      slotNumber: t.Slot?.slotNumber || '-',
      section: t.Slot?.section || '-',
      vehicleNumber: t.Vehicle?.vehicleNumber || '-',
      type: t.Vehicle?.vehicleType || '-',
    }));

    res.status(200).json(formattedTransactions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
