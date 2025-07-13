import { DataTypes } from 'sequelize';
import sequelize from '../config/database';

const Product = sequelize.define('Product', {
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  category: { type: DataTypes.STRING, allowNull: false }, // e.g. Nutrition, Supplements
  fitForAnimal: { type: DataTypes.STRING, allowNull: false }, // e.g. Cattle, Poultry
  photo: { type: DataTypes.STRING },
  price: { type: DataTypes.FLOAT, allowNull: false },
  rating: { type: DataTypes.FLOAT, defaultValue: 0 },
  priceRange: { type: DataTypes.STRING },
});

export default Product;