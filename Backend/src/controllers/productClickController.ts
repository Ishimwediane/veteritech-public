// controllers/productClickController.ts
import { Request, Response } from 'express';
import { ProductClickService } from '../services/productClickService';

const clickService = new ProductClickService();

interface ClickRequest extends Request<{ id: string }> {
  user?: { id: number };
}

  export const recordProductClick = async (req: Request, res: Response): Promise<void> => {
       console.log('Request Params:', req.params);
       const productId = Number(req.params.id);
       // Safely access user property if it exists
       const userId = (req as any).user?.id;
       console.log('Product ID:', productId, 'User  ID:', userId);
       
       await clickService.recordClick(productId, userId);
       res.json({ success: true, message: 'Click recorded' });
   };

export const getTopClickedProducts = async (req: Request, res: Response): Promise<void> => {
  const products = await clickService.getTopProducts(10);
  res.json({ success: true, data: products });
};
