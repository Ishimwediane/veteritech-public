import Blog from '../models/blog';

export class BlogService {
  async create(data: any) {
    return await Blog.create(data);
  }

  async getAll() {
    return await Blog.findAll({ order: [['createdAt', 'DESC']] });
  }

  async getById(id: number) {
    return await Blog.findByPk(id);
  }

  async update(id: number, data: any) {
    const blog = await Blog.findByPk(id);
    if (!blog) throw new Error('Blog not found');
    return await blog.update(data);
  }

  async delete(id: number) {
    const blog = await Blog.findByPk(id);
    if (!blog) throw new Error('Blog not found');
    return await blog.destroy();
  }
}
