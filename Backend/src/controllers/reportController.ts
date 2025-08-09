import { Request, Response } from 'express';
import Report from '../models/Report';
import Users from '../models/user';
import Job from '../models/job';

export const createReport = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'veterinarian') {
      return res.status(403).json({ success: false, message: 'Only veterinarians can create reports' });
    }
    const { diagnosis, treatmentDescription, vaccination, jobId } = req.body as { diagnosis: string; treatmentDescription: string; vaccination?: string; jobId: number };
    if (!diagnosis || !treatmentDescription || !jobId) {
      return res.status(400).json({ success: false, message: 'jobId, diagnosis and treatmentDescription are required' });
    }

    // Ensure job exists and is assigned to this vet
    const job = await Job.findByPk(jobId, { include: [{ model: Users, as: 'user', attributes: ['id', 'name', 'email'] }] });
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    if ((job as any).assignedTo !== user.id) {
      return res.status(403).json({ success: false, message: 'You can only report on jobs assigned to you' });
    }

    const report = await Report.create({
      jobTitle: (job as any).title,
      animalTreated: (job as any).animal,
      ownerEmail: (job as any).user?.email || '',
      ownerLocation: (job as any).location,
      diagnosis,
      treatmentDescription,
      vaccination,
      createdBy: user.id,
      jobId: (job as any).id,
    });
    const created = await Report.findByPk(report.id, {
      include: [
        { model: Users, as: 'veterinarian', attributes: ['id', 'name', 'email'] },
        { model: Job, as: 'job', include: [{ model: Users, as: 'user', attributes: ['id', 'name', 'email'] }] }
      ]
    });
    res.status(201).json({ success: true, report: created });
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
    const { diagnosis, treatmentDescription, vaccination } = req.body as { diagnosis?: string; treatmentDescription?: string; vaccination?: string };
    await report.update({ diagnosis, treatmentDescription, vaccination });
    res.status(200).json({ success: true, report });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllReports = async (req: Request, res: Response) => {
  try {
    const reports = await Report.findAll({
      order: [['createdAt', 'DESC']],
      include: [
        { model: Users, as: 'veterinarian', attributes: ['id', 'name', 'email'] },
        { model: Job, as: 'job', include: [{ model: Users, as: 'user', attributes: ['id', 'name', 'email'] }] }
      ]
    });
    res.status(200).json({ success: true, reports });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getReport = async (req: Request, res: Response) => {
  try {
    const reportId = Number(req.params.id);
    const report = await Report.findByPk(reportId, {
      include: [
        { model: Users, as: 'veterinarian', attributes: ['id', 'name', 'email'] },
        { model: Job, as: 'job', include: [{ model: Users, as: 'user', attributes: ['id', 'name', 'email'] }] }
      ]
    });
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    const user = (req as any).user;
    const isAdmin = user?.role === 'admin';
    const isCreatorVet = user?.id === (report as any).createdBy;
    const reportAny = report as any;
    const isFarmerOwner = reportAny.job && reportAny.job.user && reportAny.job.user.id === user?.id;
    if (!isAdmin && !isCreatorVet && !isFarmerOwner) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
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
    // Allow veterinarian creator or admin to delete
    if (user.role !== 'admin' && !(user.role === 'veterinarian' && report.createdBy === user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await report.destroy();
    res.status(200).json({ success: true, message: 'Report deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMyReports = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'veterinarian') {
      return res.status(403).json({ success: false, message: 'Only veterinarians can view their reports' });
    }
    const reports = await Report.findAll({
      where: { createdBy: user.id },
      order: [['createdAt', 'DESC']],
      include: [
        { model: Users, as: 'veterinarian', attributes: ['id', 'name', 'email'] },
        { model: Job, as: 'job', include: [{ model: Users, as: 'user', attributes: ['id', 'name', 'email'] }] }
      ]
    });
    res.status(200).json({ success: true, reports });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}; 

export const getReportsByJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const jobId = Number(req.params.jobId);
    const job = await Job.findByPk(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    const isAdmin = user?.role === 'admin';
    const isOwnerFarmer = user?.id === job.postedBy;
    const isAssignedVet = user?.id === job.assignedTo;
    if (!isAdmin && !isOwnerFarmer && !isAssignedVet) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const reports = await Report.findAll({
      where: { jobId },
      order: [['createdAt', 'DESC']],
      include: [
        { model: Users, as: 'veterinarian', attributes: ['id', 'name', 'email'] },
        { model: Job, as: 'job', include: [{ model: Users, as: 'user', attributes: ['id', 'name', 'email'] }] }
      ]
    });
    res.status(200).json({ success: true, reports });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMyJobReports = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can view their job reports' });
    }
    const reports = await Report.findAll({
      order: [['createdAt', 'DESC']],
      include: [
        { model: Users, as: 'veterinarian', attributes: ['id', 'name', 'email'] },
        { model: Job, as: 'job', where: { postedBy: user.id }, include: [{ model: Users, as: 'user', attributes: ['id', 'name', 'email'] }] }
      ]
    });
    res.status(200).json({ success: true, reports });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};