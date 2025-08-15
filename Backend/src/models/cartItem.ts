import { DataTypes } from 'sequelize';
import sequelize from '../config/database';
import Product from './product';
import Users from './user';

const CartItem = sequelize.define('CartItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, references: { model: Users, key: 'id' } },
  productId: { type: DataTypes.INTEGER, allowNull: false, references: { model: Product, key: 'id' } },
  quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

CartItem.belongsTo(Product, { foreignKey: 'productId' });
CartItem.belongsTo(Users, { foreignKey: 'userId' });

export default CartItem; 