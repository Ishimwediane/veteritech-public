import { Request, Response } from 'express';
import Users from '../models/user';
import Product from '../models/product';
import Blog from '../models/blog';
import ProductClick from '../models/productClicks';

export const getStats = async (req: Request, res: Response) => {
  try {
    const [userCount, productCount, blogCount, productClickCount] = await Promise.all([
      Users.count(),
      Product.count(),
      Blog.count(),
      ProductClick.count(),
    ]);
    res.json({
      success: true,
      data: {
        users: userCount,
        products: productCount,
        blogs: blogCount,
        productClicks: productClickCount,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats', error });
  }
}; 