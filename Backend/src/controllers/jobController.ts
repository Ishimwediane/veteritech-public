import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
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
  if (plain.assignedVet) {
    plain.assignedTo = plain.assignedVet;
    delete plain.assignedVet;
  }
  return plain;
}

// In: src/controllers/jobController.ts

export const createJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || (user.role !== 'farmer' && user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Only farmers or admins can post jobs' });
    }
    
    // Deconstruct all possible fields from the body
    const { title, description, location, contact, animal, assignedToVetId } = req.body;

    if (!title || !description || !location || !contact || !animal) {
      return res.status(400).json({ success: false, message: 'All required job fields must be provided' });
    }
    
    const jobData: any = {
      title,
      description,
      location,
      contact,
      animal,
      postedBy: user.id,
    };

    // --- NEW LOGIC: Check if we are assigning immediately ---
    if (assignedToVetId) {
        // If a vet ID is provided, create the job as 'assigned' and private
        jobData.assignedTo = assignedToVetId;
        jobData.status = 'assigned';
        jobData.isPrivate = true;
    } else {
        // Otherwise, create it as a public, pending job
        jobData.status = 'pending';
        jobData.isPrivate = false;
    }
    // --- END OF NEW LOGIC ---

    const job = await jobService.create(jobData);
    const jobWithDetails = await jobService.getByIdWithUser(job.id);
    
    res.status(201).json({ success: true, job: formatJob(jobWithDetails) });
  } catch (err: any) {
    console.error("Error in createJob:", err); // Good for debugging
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

    // Accept status from JSON body, query param, or urlencoded form data
    const status = req.body.status || req.query.status;

    if (!['pending', 'assigned', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const job = await jobService.getById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.postedBy !== user.id && user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You can only update your own jobs' });
    }

    if (status === 'assigned') {
      if (!job.assignedTo) {
        return res.status(400).json({ success: false, message: 'Assign a veterinarian before marking as assigned' });
      }
      await jobService.update(jobId, { status: 'assigned', isPrivate: true });
    } else if (status === 'completed') {
      if (!job.assignedTo) {
        return res.status(400).json({ success: false, message: 'Only assigned jobs can be completed' });
      }
      await jobService.update(jobId, { status: 'completed', isPrivate: true });
    } else {
      // pending
      await jobService.update(jobId, { status: 'pending', assignedTo: null, isPrivate: false });
    }

    const updatedJob = await jobService.getByIdWithUser(jobId);
    res.status(200).json({ success: true, job: formatJob(updatedJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};


export const assignVetToJob = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || (user.role !== 'farmer' && user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Only farmers or admins can assign vets to jobs' });
    }

    const jobId = Number(req.params.id);

    // Accept vetId from JSON body, query param, or urlencoded form data
    const vetId = req.body.vetId || req.query.vetId;

    if (!vetId) {
      return res.status(400).json({ success: false, message: 'Vet ID is required' });
    }

    const job = await jobService.getById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.postedBy !== user.id && user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You can only assign vets to your own jobs' });
    }

    await jobService.assignVetToJob(jobId, vetId);
    const updatedJob = await jobService.getByIdWithUser(jobId);
    res.status(200).json({ success: true, job: formatJob(updatedJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};


export const getAvailableVets = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || (user.role !== 'farmer' && user.role !== 'admin')) {
      return res.status(403).json({ success: false, message: 'Only farmers or admins can view available vets' });
    }
    
    const vets = await jobService.getAvailableVets();
    res.status(200).json({ success: true, vets });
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
    const jobs = await jobService.getJobsByFarmer(user.id);
    res.status(200).json({ success: true, jobs: jobs.map(formatJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMyAssignedJobs = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'veterinarian') {
      return res.status(403).json({ success: false, message: 'Only veterinarians can view their assigned jobs' });
    }
    const jobs = await jobService.getAssignedJobsByVet(user.id);
    res.status(200).json({ success: true, jobs: jobs.map(formatJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getPendingJobs = async (req: Request, res: Response) => {
  try {
    const jobs = await jobService.getAllWithUser();
    res.status(200).json({ success: true, jobs: jobs.map(formatJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAssignedJobs = async (req: Request, res: Response) => {
  try {
    const jobs = await jobService.getPublicAssignedJobs();
    res.status(200).json({ success: true, jobs: jobs.map(formatJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getCompletedJobs = async (req: Request, res: Response) => {
  try {
    const jobs = await jobService.getPublicCompletedJobs();
    res.status(200).json({ success: true, jobs: jobs.map(formatJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getJobById = async (req: Request, res: Response) => {
  try {
    const jobId = Number(req.params.id);
    const job = await jobService.getByIdWithUser(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Public view if job is unassigned pending and not private
    const isPublicPending = job.status === 'pending' && !job.isPrivate && !job.assignedTo;
    if (isPublicPending) {
      return res.status(200).json({ success: true, job: formatJob(job) });
    }

    // For private/assigned/completed: allow only farmer, assigned vet, or admin
    let requester: any = undefined;
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];
    if (token) {
      try {
        requester = jwt.verify(token, process.env.JWT_SECRET as string);
      } catch (_) {
        // ignore decode errors; treated as unauthenticated below
      }
    }

    if (!requester) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const isOwner = requester.id === job.postedBy;
    const isAssignedVet = requester.id === job.assignedTo;
    const isAdmin = requester.role === 'admin';
    if (!isOwner && !isAssignedVet && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    return res.status(200).json({ success: true, job: formatJob(job) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllJobsForAdmin = async (req: Request, res: Response) => {
  try {
    const jobs = await jobService.getAllJobsForAdmin();
    res.status(200).json({ success: true, jobs: jobs.map(formatJob) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
