import { Request, Response } from 'express';
import { JobService } from '../services/jobService';
import Users from '../models/user';

const jobService = new JobService();

function formatJob(job: any) {
  if (!job) return job;
  const plain = job.toJSON ? job.toJSON() : job;
  if (plain.user) {
    plain.postedBy = plain.user;
    delete plain.user;
  }
  return plain;
}

export const createJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || (user.role !== 'farmer' && user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Only farmers or admins can post jobs' });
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
    const jobWithUser = await jobService.getByIdWithUser(job.id);
    res.status(201).json({ success: true, job: formatJob(jobWithUser) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllJobs = async (req: Request, res: Response) => {
  try {
    const jobs = await jobService.getAllWithUser();
    res.status(200).json({ success: true, jobs: jobs.map(formatJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || (user.role !== 'farmer' && user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Only farmers or admins can update jobs' });
    }
    const jobId = Number(req.params.id);
    const job = await jobService.getById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    if (job.postedBy !== user.id && user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You can only update your own jobs' });
    }
    const { title, description, location, contact, animal } = req.body;
    await jobService.update(jobId, { title, description, location, contact, animal });
    const updatedJob = await jobService.getByIdWithUser(jobId);
    res.status(200).json({ success: true, job: formatJob(updatedJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateJobStatus = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || (user.role !== 'farmer' && user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Only farmers or admins can update job status' });
    }
    const jobId = Number(req.params.id);
    const { status } = req.body;
    if (!['pending', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const job = await jobService.getById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    if (job.postedBy !== user.id && user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You can only update your own jobs' });
    }
    await jobService.update(jobId, { status });
    const updatedJob = await jobService.getByIdWithUser(jobId);
    res.status(200).json({ success: true, job: formatJob(updatedJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const saveJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    const jobId = Number(req.params.id);
    const job = await jobService.getById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    let savedBy = job.savedBy || [];
    const alreadySaved = savedBy.includes(user.id);
    if (!alreadySaved) savedBy.push(user.id);
    await jobService.update(jobId, { savedBy });
    const updatedJob = await jobService.getByIdWithUser(jobId);
    res.status(200).json({ success: true, job: formatJob(updatedJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const unsaveJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    const jobId = Number(req.params.id);
    const job = await jobService.getById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    let savedBy = job.savedBy || [];
    savedBy = savedBy.filter((id: number) => id !== user.id);
    await jobService.update(jobId, { savedBy });
    const updatedJob = await jobService.getByIdWithUser(jobId);
    res.status(200).json({ success: true, job: formatJob(updatedJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || (user.role !== 'farmer' && user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Only farmers or admins can delete jobs' });
    }
    const jobId = Number(req.params.id);
    const job = await jobService.getById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    if (job.postedBy !== user.id && user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You can only delete your own jobs' });
    }
    await jobService.delete(jobId);
    res.status(200).json({ success: true, message: 'Job deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getSavedJobsForUser = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    const jobs = await jobService.getSavedJobsByUser(user.id);
    res.status(200).json({ success: true, jobs: jobs.map(formatJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMyJobs = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'farmer') {
      return res.status(403).json({ success: false, message: 'Only farmers can view their jobs' });
    }
    const jobs = await jobService.getAllWithUser();
    const myJobs = jobs.filter((job: any) => job.postedBy === user.id);
    res.status(200).json({ success: true, jobs: myJobs.map(formatJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getPendingJobs = async (req: Request, res: Response) => {
  try {
    const jobs = await jobService.getAllWithUser();
    const pendingJobs = jobs.filter((job: any) => job.status === 'pending');
    res.status(200).json({ success: true, jobs: pendingJobs.map(formatJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getCompletedJobs = async (req: Request, res: Response) => {
  try {
    const jobs = await jobService.getAllWithUser();
    const completedJobs = jobs.filter((job: any) => job.status === 'completed');
    res.status(200).json({ success: true, jobs: completedJobs.map(formatJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
