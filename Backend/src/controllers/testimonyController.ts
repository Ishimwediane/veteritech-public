import { Request, Response } from 'express';
import Testimony from '../models/Testimony';

export const createTestimony = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can post testimonies' });
    }
    const { content, name } = req.body;
    if (!content || !name) {
      return res.status(400).json({ success: false, message: 'Content and name are required' });
    }
    const testimony = await Testimony.create({ content, name });
    res.status(201).json({ success: true, testimony });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const editTestimony = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can edit testimonies' });
    }
    const testimonyId = Number(req.params.id);
    const testimony = await Testimony.findByPk(testimonyId);
    if (!testimony) {
      return res.status(404).json({ success: false, message: 'Testimony not found' });
    }
    const { content, name } = req.body;
    await testimony.update({ content, name });
    res.status(200).json({ success: true, testimony });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllTestimonies = async (req: Request, res: Response) => {
  try {
    const testimonies = await Testimony.findAll({ order: [['createdAt', 'DESC']] });
    res.status(200).json({ success: true, testimonies });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteTestimony = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can delete testimonies' });
    }
    const testimonyId = Number(req.params.id);
    const testimony = await Testimony.findByPk(testimonyId);
    if (!testimony) {
      return res.status(404).json({ success: false, message: 'Testimony not found' });
    }
    await testimony.destroy();
    res.status(200).json({ success: true, message: 'Testimony deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}; 