import { DataTypes } from 'sequelize';
import sequelize from '../config/database';
import User from './user';

const Job = sequelize.define('Job', {
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  location: { type: DataTypes.STRING, allowNull: false },
  contact: { type: DataTypes.STRING, allowNull: false },
  animal: { type: DataTypes.STRING, allowNull: false },
  postedBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'Users', key: 'id' },
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
}, {
  updatedAt: false,
});

Job.belongsTo(User, { foreignKey: 'postedBy', as: 'user' });

export default Job; 