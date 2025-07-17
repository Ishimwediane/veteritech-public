import { Request, Response } from 'express';
import TeamMember from '../models/TeamMember';

export const createTeamMember = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can add team members' });
    }
    const { name, title, image } = req.body;
    if (!name || !title || !image) {
      return res.status(400).json({ success: false, message: 'Name, title, and image are required' });
    }
    const member = await TeamMember.create({ name, title, image });
    res.status(201).json({ success: true, member });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const editTeamMember = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can edit team members' });
    }
    const memberId = Number(req.params.id);
    const member = await TeamMember.findByPk(memberId);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Team member not found' });
    }
    const { name, title, image } = req.body;
    await member.update({ name, title, image });
    res.status(200).json({ success: true, member });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllTeamMembers = async (req: Request, res: Response) => {
  try {
    const members = await TeamMember.findAll({ order: [['createdAt', 'DESC']] });
    res.status(200).json({ success: true, members });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteTeamMember = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can delete team members' });
    }
    const memberId = Number(req.params.id);
    const member = await TeamMember.findByPk(memberId);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Team member not found' });
    }
    await member.destroy();
    res.status(200).json({ success: true, message: 'Team member deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}; 