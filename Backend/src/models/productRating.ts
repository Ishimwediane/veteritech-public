import { DataTypes } from 'sequelize';
import sequelize from '../config/database';
import Product from './product';

const ProductRating = sequelize.define('ProductRating', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  productId: { type: DataTypes.INTEGER, allowNull: false, references: { model: Product, key: 'id' } },
  userId: { type: DataTypes.INTEGER, allowNull: true }, // nullable for guests
  rating: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
  comment: { type: DataTypes.STRING, allowNull: true },
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

export default ProductRating; 