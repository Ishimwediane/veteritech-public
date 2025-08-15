import { DataTypes } from 'sequelize';
import sequelize from '../config/database';
import Product from './product';

const ProductClick = sequelize.define('ProductClick', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  productId: { type: DataTypes.INTEGER, allowNull: false, references: { model: Product, key: 'id' }},
  userId: { type: DataTypes.INTEGER, allowNull: true }, // nullable for guests
  clickedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

export default ProductClick;
