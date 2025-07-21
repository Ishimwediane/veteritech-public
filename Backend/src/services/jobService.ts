import Job from '../models/job';
import Users from '../models/user';

export class JobService {
  async create(data: any) {
    return await Job.create(data);
  }

  async getAll() {
    return await Job.findAll({ order: [['createdAt', 'DESC']] });
  }

  async getAllWithUser() {
    return await Job.findAll({
      order: [['createdAt', 'DESC']],
      include: [{
        model: Users,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }]
    });
  }

  async getById(id: number) {
    return await Job.findByPk(id);
  }

  async getByIdWithUser(id: number) {
    return await Job.findByPk(id, {
      include: [{
        model: Users,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }]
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
      },
      order: [['createdAt', 'DESC']],
      include: [{
        model: Users,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }]
    });
  }
} 