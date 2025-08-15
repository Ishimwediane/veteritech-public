import { Request, Response } from 'express';
import FAQ from '../models/FAQ';

export const createFAQ = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can add FAQs' });
    }
    const { question, answer } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ success: false, message: 'Question and answer are required' });
    }
    const faq = await FAQ.create({ question, answer });
    res.status(201).json({ success: true, faq });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const editFAQ = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can edit FAQs' });
    }
    const faqId = Number(req.params.id);
    const faq = await FAQ.findByPk(faqId);
    if (!faq) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }
    const { question, answer } = req.body;
    await faq.update({ question, answer });
    res.status(200).json({ success: true, faq });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllFAQs = async (req: Request, res: Response) => {
  try {
    const faqs = await FAQ.findAll({ order: [['createdAt', 'DESC']] });
    res.status(200).json({ success: true, faqs });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteFAQ = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can delete FAQs' });
    }
    const faqId = Number(req.params.id);
    const faq = await FAQ.findByPk(faqId);
    if (!faq) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }
    await faq.destroy();
    res.status(200).json({ success: true, message: 'FAQ deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}; 