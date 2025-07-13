
// ✅ controllers/productController.ts
import { Request, Response } from 'express';
import { ProductService } from '../services/productService';
import { uploadToCloudinary } from '../utils/uploadToCloudinary';

const productService = new ProductService();

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, description, category, fitForAnimal, price, priceRange } = req.body;
    let photo = '';

    if (req.file) {
      const result: any = await uploadToCloudinary(req.file.buffer, 'animal-products');
      photo = result.secure_url;
    }

    const product = await productService.create({
      name,
      description,
      category,
      fitForAnimal,
      price: parseFloat(price),
      priceRange,
      photo,
      rating: 0,
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Product creation failed', error });
  }
};

export const getAllProducts = async (req: Request, res: Response) => {
  const products = await productService.getAll();
  res.json({ success: true, data: products });
};

export const getProductById = async (req: Request, res: Response) => {
  const product = await productService.getById(+req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, data: product });
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const { name, description, category, fitForAnimal, price, priceRange } = req.body;
    let photo = req.body.photo; // fallback to existing if not re-uploaded

    if (req.file) {
      const result: any = await uploadToCloudinary(req.file.buffer, 'animal-products');
      photo = result.secure_url;
    }

    const updated = await productService.update(+req.params.id, {
      name,
      description,
      category,
      fitForAnimal,
      price: parseFloat(price),
      priceRange,
      photo,
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Product update failed', error });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  await productService.delete(+req.params.id);
  res.json({ success: true, message: 'Product deleted' });
};


