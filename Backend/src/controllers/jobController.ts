import { Request, Response } from 'express';
import Job from '../models/job';

// Create a new job
export const createJob = async (req: Request, res: Response) => {
  try {
    const { title, description, location, contact, animal } = req.body;
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });
    if (!animal) return res.status(400).json({ message: 'Animal is required' });

    const job = await Job.create({
      title,
      description,
      location,
      contact,
      animal,
      postedBy: userId,
    });
    await job.populate('postedBy', 'name email');
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
};

// Get all jobs, with optional filtering by location and animal
export const getAllJobs = async (req: Request, res: Response) => {
  try {
    const { location, animal } = req.query;
    const filter: any = {};
    if (location) filter.location = location;
    if (animal) filter.animal = animal;
    const jobs = await Job.find(filter).populate('postedBy', 'name email').sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
};

// Update a job (only by owner)
export const updateJob = async (req: Request, res: Response) => {
  try {
    const jobId = req.params.id;
    const userId = req.user?.id;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Forbidden: Not your job' });
    }
    const { title, description, location, contact, animal } = req.body;
    if (title) job.title = title;
    if (description) job.description = description;
    if (location) job.location = location;
    if (contact) job.contact = contact;
    if (animal) job.animal = animal;
    await job.save();
    await job.populate('postedBy', 'name email');
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
};

// Delete a job (only by owner)
export const deleteJob = async (req: Request, res: Response) => {
  try {
    const jobId = req.params.id;
    const userId = req.user?.id;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Forbidden: Not your job' });
    }
    await job.deleteOne();
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
}; 