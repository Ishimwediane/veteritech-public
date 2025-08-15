import { Request, Response } from 'express';
import ProductRating from '../models/productRating';
import Product from '../models/product';

export const addRating = async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    const { rating, comment, userId } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });
    }
    const newRating = await ProductRating.create({
      productId,
      userId: userId || null,
      rating,
      comment: comment || null,
    });
    // Update product's average rating
    const ratings = await ProductRating.findAll({ where: { productId } });
    const avgRating = ratings.reduce((sum, r) => sum + (r.get('rating') as number), 0) / ratings.length;
    await Product.update({ rating: avgRating }, { where: { id: productId } });
    res.json({ success: true, message: 'Rating added', data: newRating });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add rating', error });
  }
};

export const getRatings = async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;
    const ratings = await ProductRating.findAll({
      where: { productId },
      order: [['createdAt', 'DESC']],
    });
    res.json({ success: true, data: ratings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch ratings', error });
  }
}; 