import Product from "../models/product";
export class ProductService {
  async create(data: any) {
    return await Product.create(data);
  }

  async getAll() {
    return await Product.findAll();
  }

  async getById(id: number) {
    return await Product.findByPk(id);
  }

  async update(id: number, data: any) {
    const product = await Product.findByPk(id);
    if (!product) throw new Error('Product not found');
    return await product.update(data);
  }

  async delete(id: number) {
    const product = await Product.findByPk(id);
    if (!product) throw new Error('Product not found');
    return await product.destroy();
  }
}