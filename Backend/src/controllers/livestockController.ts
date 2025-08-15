import { Request, Response } from 'express';
import Livestock from '../models/Livestock';
import Users from '../models/user';

export const createLivestock = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can add livestock' });
    }
    const { animalType, quantity, description } = req.body;
    if (!animalType || !quantity) {
      return res.status(400).json({ success: false, message: 'Animal type and quantity are required' });
    }
    const livestock = await Livestock.create({
      farmerId: user.id,
      animalType,
      quantity,
      description,
    });
    res.status(201).json({ success: true, livestock });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const editLivestock = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can edit livestock' });
    }
    const livestockId = Number(req.params.id);
    const livestock = await Livestock.findByPk(livestockId);
    if (!livestock) {
      return res.status(404).json({ success: false, message: 'Livestock not found' });
    }
    if (livestock.farmerId !== user.id) {
      return res.status(403).json({ success: false, message: 'You can only edit your own livestock' });
    }
    const { animalType, quantity, description } = req.body;
    await livestock.update({ animalType, quantity, description });
    res.status(200).json({ success: true, livestock });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllLivestock = async (req: Request, res: Response) => {
  try {
    const livestock = await Livestock.findAll({
      order: [['createdAt', 'DESC']],
      include: [{ model: Users, as: 'farmer', attributes: ['id', 'name', 'email'] }]
    });
    res.status(200).json({ success: true, livestock });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getLivestock = async (req: Request, res: Response) => {
  try {
    const livestockId = Number(req.params.id);
    const livestock = await Livestock.findByPk(livestockId, {
      include: [{ model: Users, as: 'farmer', attributes: ['id', 'name', 'email'] }]
    });
    if (!livestock) {
      return res.status(404).json({ success: false, message: 'Livestock not found' });
    }
    res.status(200).json({ success: true, livestock });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteLivestock = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can delete livestock' });
    }
    const livestockId = Number(req.params.id);
    const livestock = await Livestock.findByPk(livestockId);
    if (!livestock) {
      return res.status(404).json({ success: false, message: 'Livestock not found' });
    }
    if (livestock.farmerId !== user.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own livestock' });
    }
    await livestock.destroy();
    res.status(200).json({ success: true, message: 'Livestock deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}; 

export const getMyLivestock = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    // Ensure user is authenticated and is a farmer
    if (!user || user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can view their livestock' });
    }

    // Find all livestock where farmerId matches the logged-in user's id
    const livestock = await Livestock.findAll({
      where: { farmerId: user.id }, // This is the key change
      order: [['createdAt', 'DESC']],
      include: [{ model: Users, as: 'farmer', attributes: ['id', 'name', 'email'] }]
    });

    res.status(200).json({ success: true, livestock });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
