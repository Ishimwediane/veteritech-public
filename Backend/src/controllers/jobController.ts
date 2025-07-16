import { Request, Response } from 'express';
import Job from '../models/job';
import Users from '../models/user';

// Create a new job
export const createJob = async (req: Request, res: Response) => {
  try {
    const { title, description, location, contact, animal } = req.body;
    const userId = (req as any).user?.id;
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
    // Optionally include user info
    const user = await Users.findByPk(userId, { attributes: ['id', 'name', 'email'] });
    res.status(201).json({ ...job.toJSON(), postedBy: user, createdAt: job.createdAt });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
};

// Get all jobs, with optional filtering by location and animal
export const getAllJobs = async (req: Request, res: Response) => {
  try {
    const { location, animal } = req.query;
    const where: any = {};
    if (location) where.location = location;
    if (animal) where.animal = animal;
    const jobs = await Job.findAll({
      where,
      order: [['createdAt', 'DESC']],
      include: [{ model: Users, attributes: ['id', 'name', 'email'], as: 'user' }],
    });
    // Map postedBy to user info
    const jobsWithUser = jobs.map((job: any) => {
      const jobJson = job.toJSON();
      return {
        ...jobJson,
        postedBy: jobJson.user,
        createdAt: jobJson.createdAt,
      };
    });
    res.json(jobsWithUser);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
};

// Update a job (only by owner)
export const updateJob = async (req: Request, res: Response) => {
  try {
    const jobId = req.params.id;
    const userId = (req as any).user?.id;
    const job = await Job.findByPk(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy !== userId) {
      return res.status(403).json({ message: 'Forbidden: Not your job' });
    }
    const { title, description, location, contact, animal } = req.body;
    if (title) job.title = title;
    if (description) job.description = description;
    if (location) job.location = location;
    if (contact) job.contact = contact;
    if (animal) job.animal = animal;
    await job.save();
    const user = await Users.findByPk(userId, { attributes: ['id', 'name', 'email'] });
    res.json({ ...job.toJSON(), postedBy: user, createdAt: job.createdAt });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
};

// Delete a job (only by owner)
export const deleteJob = async (req: Request, res: Response) => {
  try {
    const jobId = req.params.id;
    const userId = (req as any).user?.id;
    const job = await Job.findByPk(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy !== userId) {
      return res.status(403).json({ message: 'Forbidden: Not your job' });
    }
    await job.destroy();
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
}; 