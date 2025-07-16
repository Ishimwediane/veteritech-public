import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import User from './user';

export interface JobAttributes {
  id?: number;
  title: string;
  description: string;
  location: string;
  contact: string;
  animal: string;
  postedBy: number;
  createdAt?: Date;
}

export interface JobCreationAttributes extends Optional<JobAttributes, 'id' | 'createdAt'> {}

class Job extends Model<JobAttributes, JobCreationAttributes> implements JobAttributes {
  public id!: number;
  public title!: string;
  public description!: string;
  public location!: string;
  public contact!: string;
  public animal!: string;
  public postedBy!: number;
  public readonly createdAt!: Date;
}

Job.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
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
  },
  {
    sequelize,
    modelName: 'Job',
    updatedAt: false,
  }
);

Job.belongsTo(User, { foreignKey: 'postedBy', as: 'user' });

export default Job; 