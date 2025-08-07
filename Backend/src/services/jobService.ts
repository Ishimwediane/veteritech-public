import Job from '../models/job';
import Users from '../models/user';

export class JobService {
  async create(data: any) {
    return await Job.create(data);
  }

  async getAll() {
    return await Job.findAll({ 
      where: { 
        isPrivate: false,
        status: 'pending'
      },
      order: [['createdAt', 'DESC']] 
    });
  }

  async getAllWithUser() {
    return await Job.findAll({
      where: { 
        isPrivate: false,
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
        savedBy: {
          [require('sequelize').Op.contains]: [userId],
        },
        isPrivate: false,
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
      status: 'assigned'
      // Keep isPrivate as true - only the assigned vet can see it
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
    return await Job.findAll({
      where: { 
        isPrivate: false,
        status: 'assigned'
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

  async getPublicCompletedJobs() {
    return await Job.findAll({
      where: { 
        isPrivate: false,
        status: 'completed'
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
} 