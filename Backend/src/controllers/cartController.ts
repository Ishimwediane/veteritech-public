import { Request, Response } from 'express';
import CartItem from '../models/cartItem';
import Product from '../models/product';

export const addToCart = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any)?.id || req.body.userId;
    const { productId, quantity } = req.body;
    if (!userId || !productId) {
      return res.status(400).json({ success: false, message: 'userId and productId are required.' });
    }
    // Check if item already in cart, update quantity if so
    const [item, created] = await CartItem.findOrCreate({
      where: { userId, productId },
      defaults: { quantity: quantity || 1 },
    });
    if (!created) {
      const currentQty = item.get('quantity') as number;
      item.set('quantity', currentQty + (quantity || 1));
      await item.save();
    }
    res.json({ success: true, message: 'Added to cart', data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add to cart', error });
  }
};

export const getCart = async (req: Request, res: Response) => {
  try {
    const userIdRaw = (req.user as any)?.id || req.query.userId;
    const userId = Number(userIdRaw);
    if (!userId || isNaN(userId)) {
      return res.status(400).json({ success: false, message: 'userId is required and must be a number.' });
    }
    const cart = await CartItem.findAll({
      where: { userId },
      include: [{ model: Product }],
    });
    res.json({ success: true, data: cart });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get cart', error });
  }
};

export const removeFromCart = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any)?.id || req.body.userId;
    const { cartItemId } = req.params;
    const item = await CartItem.findOne({ where: { id: cartItemId, userId } });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Cart item not found.' });
    }
    await item.destroy();
    res.json({ success: true, message: 'Removed from cart' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove from cart', error });
  }
};

export const checkout = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any)?.id || req.body.userId;
    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId is required.' });
    }
    await CartItem.destroy({ where: { userId } });
    res.json({ success: true, message: 'Checkout successful. Cart cleared.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Checkout failed', error });
  }
}; 