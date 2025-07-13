import { DataTypes } from 'sequelize';
import sequelize from '../config/database';

const Blog = sequelize.define('Blog', {
  title: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
  photo: { type: DataTypes.STRING },
});

export default Blog;