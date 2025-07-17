import { Request, Response } from 'express';
import VetRating from '../models/VetRating';
import Users from '../models/user';

export const createVetRating = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can rate veterinarians' });
    }
    const { veterinarianId, rating, comment } = req.body;
    if (!veterinarianId || !rating) {
      return res.status(400).json({ success: false, message: 'Veterinarian and rating are required' });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }
    // Optionally: prevent duplicate rating by same farmer for same vet
    const existing = await VetRating.findOne({ where: { veterinarianId, farmerId: user.id } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already rated this veterinarian' });
    }
    const vetRating = await VetRating.create({ veterinarianId, farmerId: user.id, rating, comment });
    res.status(201).json({ success: true, vetRating });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getVetRatings = async (req: Request, res: Response) => {
  try {
    const veterinarianId = Number(req.params.vetId);
    const ratings = await VetRating.findAll({
      where: { veterinarianId },
      include: [{ model: Users, as: 'farmer', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({ success: true, ratings });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getVetAverageRating = async (req: Request, res: Response) => {
  try {
    const veterinarianId = Number(req.params.vetId);
    const result = await VetRating.findAll({
      where: { veterinarianId },
      attributes: [[VetRating.sequelize!.fn('AVG', VetRating.sequelize!.col('rating')), 'avgRating']]
    });
    const avgRating = result[0]?.get('avgRating') || 0;
    res.status(200).json({ success: true, avgRating: Number(avgRating) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}; 