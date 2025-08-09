import Job from '../models/job';
import Users from '../models/user';
import { Op } from 'sequelize';

export class JobService {
  async create(data: any) {
    return await Job.create(data);
  }

  async getAllJobsForAdmin() {
    return await Job.findAll({
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: Users,
          as: 'user',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Users,
          as: 'assignedVet',
          attributes: ['id', 'name', 'email', 'specialization']
        }
      ]
    });
  }

  async getAll() {
    // Public feed shows only unassigned jobs
    return await Job.findAll({ 
      where: { 
        isPrivate: false,
        assignedTo: { [Op.is]: null },
        status: 'pending'
      },
      order: [['createdAt', 'DESC']] 
    });
  }

  async getAllWithUser() {
    // Public feed shows only unassigned jobs
    return await Job.findAll({
      where: { 
        isPrivate: false,
        assignedTo: { [Op.is]: null },
        status: 'pending'
      },
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: Users,
          as: 'user',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Users,
          as: 'assignedVet',
          attributes: ['id', 'name', 'email', 'specialization']
        }
      ]
    });
  }

  async getById(id: number) {
    return await Job.findByPk(id);
  }

  async getByIdWithUser(id: number) {
    return await Job.findByPk(id, {
      include: [
        {
          model: Users,
          as: 'user',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Users,
          as: 'assignedVet',
          attributes: ['id', 'name', 'email', 'specialization']
        }
      ]
    });
  }

  async update(id: number, data: any) {
    const job = await Job.findByPk(id);
    if (!job) throw new Error('Job not found');
    return await job.update(data);
  }

  async delete(id: number) {
    const job = await Job.findByPk(id);
    if (!job) throw new Error('Job not found');
    return await job.destroy();
  }

  async getSavedJobsByUser(userId: number) {
    return await Job.findAll({
      where: {
        savedBy: { [Op.contains]: [userId] },
        isPrivate: false,
        assignedTo: { [Op.is]: null },
        status: 'pending'
      },
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: Users,
          as: 'user',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Users,
          as: 'assignedVet',
          attributes: ['id', 'name', 'email', 'specialization']
        }
      ]
    });
  }

  async getJobsByFarmer(farmerId: number) {
    return await Job.findAll({
      where: { postedBy: farmerId },
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: Users,
          as: 'user',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Users,
          as: 'assignedVet',
          attributes: ['id', 'name', 'email', 'specialization']
        }
      ]
    });
  }

  async getAssignedJobsByVet(vetId: number) {
    return await Job.findAll({
      where: { assignedTo: vetId },
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: Users,
          as: 'user',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Users,
          as: 'assignedVet',
          attributes: ['id', 'name', 'email', 'specialization']
        }
      ]
    });
  }

  async assignVetToJob(jobId: number, vetId: number) {
    const job = await Job.findByPk(jobId);
    if (!job) throw new Error('Job not found');
    
    // Check if the vet exists and is a veterinarian
    const vet = await Users.findByPk(vetId);
    if (!vet || vet.role !== 'veterinarian') {
      throw new Error('Invalid veterinarian');
    }

    return await job.update({
      assignedTo: vetId,
      status: 'assigned',
      isPrivate: true
    });
  }

  async getAvailableVets() {
    return await Users.findAll({
      where: { 
        role: 'veterinarian',
        isActive: true,
        isVerified: true
      },
      attributes: ['id', 'name', 'email', 'specialization', 'availability', 'address']
    });
  }

  async getPublicAssignedJobs() {
    // Public assigned jobs are not shown; keep method for compatibility but return empty list
    return [] as any;
  }

  async getPublicCompletedJobs() {
    // Completed jobs are private to farmer and assigned vet
    return [] as any;
  }
} 