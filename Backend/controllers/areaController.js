import { Area, Slot } from '../models/index.js';

export const getAreas = async (req, res) => {
  try {
    const areas = await Area.findAll();
    res.status(200).json(areas);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const createArea = async (req, res) => {
  try {
    const { name, rate2W, rate4W, count2W, count4W } = req.body;
    
    const existing = await Area.findOne({ where: { name } });
    if (existing) return res.status(400).json({ message: 'Area already exists' });

    const area = await Area.create({ name, rate2W, rate4W });

    const slotsToCreate = [];
    const ts = Date.now();

    for(let i=0; i<count2W; i++) {
       slotsToCreate.push({ slotNumber: `2W-${name}-${ts}-${i}`, type: '2W', section: name });
    }
    for(let i=0; i<count4W; i++) {
       slotsToCreate.push({ slotNumber: `4W-${name}-${ts}-${i}`, type: '4W', section: name });
    }

    if (slotsToCreate.length > 0) {
      await Slot.bulkCreate(slotsToCreate);
    }

    res.status(201).json({ message: 'Area created successfully', area });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteArea = async (req, res) => {
  try {
    const { name } = req.params;
    const occupiedSlots = await Slot.count({ where: { section: name, status: 'occupied' } });
    if (occupiedSlots > 0) return res.status(400).json({ message: 'Cannot delete area with occupied slots' });

    await Slot.destroy({ where: { section: name } });
    await Area.destroy({ where: { name } });

    res.status(200).json({ message: 'Area deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }       
};

export const updateArea = async (req, res) => {
  try {
    const { name } = req.params;
    const { rate2W, rate4W, count2W, count4W } = req.body;
    
    const area = await Area.findOne({ where: { name } });
    if (!area) return res.status(404).json({ message: 'Area not found' });
    
    area.rate2W = rate2W;
    area.rate4W = rate4W;
    await area.save();
    
    const current2W = await Slot.count({ where: { section: name, type: '2W' } });
    const current4W = await Slot.count({ where: { section: name, type: '4W' } });
    
    let slotsToCreate = [];
    const ts = Date.now();
    if (count2W > current2W) {
      for(let i=0; i<(count2W - current2W); i++) slotsToCreate.push({ slotNumber: `2W-NEW-${ts}-${i}`, type: '2W', section: name });
    } else if (count2W < current2W) {
      const available2W = await Slot.findAll({ where: { section: name, type: '2W', status: 'available' }, limit: current2W - count2W });
      for (const slot of available2W) await slot.destroy();
    }
    
    if (count4W > current4W) {
      for(let i=0; i<(count4W - current4W); i++) slotsToCreate.push({ slotNumber: `4W-NEW-${ts}-${i}`, type: '4W', section: name });
    } else if (count4W < current4W) {
      const available4W = await Slot.findAll({ where: { section: name, type: '4W', status: 'available' }, limit: current4W - count4W });
      for (const slot of available4W) await slot.destroy();
    }
    
    if (slotsToCreate.length > 0) await Slot.bulkCreate(slotsToCreate);

    res.status(200).json({ message: 'Area updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
