import { Request, Response } from 'express';
import Report from '../models/Report';
import Users from '../models/user';

export const createReport = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'veterinarian') {
      return res.status(403).json({ success: false, message: 'Only veterinarians can create reports' });
    }
    const { jobTitle, animalTreated, ownerEmail, ownerLocation, diagnosis, treatmentDescription, vaccination, jobId } = req.body;
    if (!jobTitle || !animalTreated || !ownerEmail || !ownerLocation || !diagnosis || !treatmentDescription) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled' });
    }
    const report = await Report.create({
      jobTitle,
      animalTreated,
      ownerEmail,
      ownerLocation,
      diagnosis,
      treatmentDescription,
      vaccination,
      createdBy: user.id,
      jobId,
    });
    res.status(201).json({ success: true, report });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const editReport = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'veterinarian') {
      return res.status(403).json({ success: false, message: 'Only veterinarians can edit reports' });
    }
    const reportId = Number(req.params.id);
    const report = await Report.findByPk(reportId);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    if (report.createdBy !== user.id) {
      return res.status(403).json({ success: false, message: 'You can only edit your own reports' });
    }
    const { jobTitle, animalTreated, ownerEmail, ownerLocation, diagnosis, treatmentDescription, vaccination, jobId } = req.body;
    await report.update({ jobTitle, animalTreated, ownerEmail, ownerLocation, diagnosis, treatmentDescription, vaccination, jobId });
    res.status(200).json({ success: true, report });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllReports = async (req: Request, res: Response) => {
  try {
    const reports = await Report.findAll({
      order: [['createdAt', 'DESC']],
      include: [{ model: Users, as: 'veterinarian', attributes: ['id', 'name', 'email'] }]
    });
    res.status(200).json({ success: true, reports });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getReport = async (req: Request, res: Response) => {
  try {
    const reportId = Number(req.params.id);
    if (!reportId || isNaN(reportId)) {
      return res.status(400).json({ success: false, message: 'Invalid report ID' });
    }
    const report = await Report.findByPk(reportId, {
      include: [{ model: Users, as: 'veterinarian', attributes: ['id', 'name', 'email'] }]
    });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.status(200).json({ success: true, report });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteReport = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const reportId = Number(req.params.id);
    const report = await Report.findByPk(reportId);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    // Allow veterinarian or farmer to delete
    if (user.role !== 'veterinarian' && user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    // Optionally, restrict farmer to only delete their own reports (if you want)
    await report.destroy();
    res.status(200).json({ success: true, message: 'Report deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMyReports = async (req: Request, res: Response) => {
  try {
    console.log('user:', (req as any).user); // Debug log
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    const reports = await Report.findAll({
      where: { createdBy: userId },
      order: [['createdAt', 'DESC']],
      include: [{ model: Users, as: 'veterinarian', attributes: ['id', 'name', 'email'] }]
    });
    res.status(200).json({ success: true, reports });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}; 