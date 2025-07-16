import { Request, Response } from 'express';
import { JobService } from '../services/jobService';

const jobService = new JobService();

export const createJob = async (req: Request, res: Response) => {
  try {
    // Only farmers can post jobs
    const user = (req as any).user;
    if (!user || user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can post jobs' });
    }
    const { title, description, location, contact, animal } = req.body;
    if (!title || !description || !location || !contact || !animal) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }
    const job = await jobService.create({
      title,
      description,
      location,
      contact,
      animal,
      postedBy: user.id,
    });
    res.status(201).json({ success: true, job });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllJobs = async (req: Request, res: Response) => {
  try {
    const jobs = await jobService.getAll();
    res.status(200).json({ success: true, jobs });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can update jobs' });
    }
    const jobId = Number(req.params.id);
    const job = await jobService.getById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    if (job.postedBy !== user.id) {
      return res.status(403).json({ success: false, message: 'You can only update your own jobs' });
    }
    const { title, description, location, contact, animal } = req.body;
    const updatedJob = await jobService.update(jobId, { title, description, location, contact, animal });
    res.status(200).json({ success: true, job: updatedJob });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can delete jobs' });
    }
    const jobId = Number(req.params.id);
    const job = await jobService.getById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    if (job.postedBy !== user.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own jobs' });
    }
    await jobService.delete(jobId);
    res.status(200).json({ success: true, message: 'Job deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
