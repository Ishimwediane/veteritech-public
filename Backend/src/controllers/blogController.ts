import { Request, Response } from 'express';
import { BlogService } from '../services/blogService';
import { uploadToCloudinary } from '../utils/uploadToCloudinary';

const blogService = new BlogService();

export const createBlog = async (req: Request, res: Response) => {
  try {
    const { title, content } = req.body;
    let photo = '';

    if (req.file) {
      const result: any = await uploadToCloudinary(req.file.buffer, 'blogs');
      photo = result.secure_url;
    }

    const blog = await blogService.create({ title, content, photo });
    res.status(201).json({ success: true, data: blog });
  } catch (error: any) {
    console.error('❌ Blog creation error:', error.message);
    res.status(500).json({ success: false, message: 'Blog creation failed', error: error.message });
  }
};

export const getAllBlogs = async (req: Request, res: Response) => {
  const blogs = await blogService.getAll();
  res.json({ success: true, data: blogs });
};

export const getBlogById = async (req: Request, res: Response) => {
  const blog = await blogService.getById(+req.params.id);
  if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
  res.json({ success: true, data: blog });
};

export const updateBlog = async (req: Request, res: Response) => {
  try {
    const { title, content } = req.body;
    let photo = req.body.photo;

    if (req.file) {
      const result: any = await uploadToCloudinary(req.file.buffer, 'blogs');
      photo = result.secure_url;
    }

    const updated = await blogService.update(+req.params.id, { title, content, photo });
    res.json({ success: true, data: updated });
  } catch (error: any) {
    console.error('❌ Blog update error:', error.message);
    res.status(500).json({ success: false, message: 'Blog update failed', error: error.message });
  }
};

export const deleteBlog = async (req: Request, res: Response) => {
  await blogService.delete(+req.params.id);
  res.json({ success: true, message: 'Blog deleted' });
};
