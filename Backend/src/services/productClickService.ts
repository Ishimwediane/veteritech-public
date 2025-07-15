import ProductClick from '../models/productClicks';
import sequelize from '../config/database';

export class ProductClickService {
  async recordClick(productId: number, userId?: number) {
    return await ProductClick.create({ productId, userId });
  }

  async getTopProducts(limit: number = 10) {
    return await ProductClick.findAll({
      attributes: [
        'productId',
        [sequelize.fn('COUNT', sequelize.col('productId')), 'clickCount']
      ],
      group: ['productId'],
      order: [[sequelize.literal('"clickCount"'), 'DESC']], // ✅ correct alias reference
      limit,
    });
  }
}
