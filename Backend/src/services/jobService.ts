import Job from '../models/job';

export class JobService {
  async create(data: any) {
    return await Job.create(data);
  }

  async getAll() {
    return await Job.findAll({ order: [['createdAt', 'DESC']] });
  }

  async getById(id: number) {
    return await Job.findByPk(id);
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
} 