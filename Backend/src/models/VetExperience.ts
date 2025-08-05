import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import VetPortfolio from './VetPortfolio';

export interface VetExperienceAttributes {
  id?: number;
  portfolioId: number;
  title: string;
  company: string;
  startDate?: Date;
  endDate?: Date;
  current?: boolean;
  description?: string;
  achievements?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface VetExperienceCreationAttributes extends Optional<VetExperienceAttributes, 'id' | 'startDate' | 'endDate' | 'current' | 'description' | 'achievements' | 'createdAt' | 'updatedAt'> {}

class VetExperience extends Model<VetExperienceAttributes, VetExperienceCreationAttributes> implements VetExperienceAttributes {
  public id!: number;
  public portfolioId!: number;
  public title!: string;
  public company!: string;
  public startDate?: Date;
  public endDate?: Date;
  public current?: boolean;
  public description?: string;
  public achievements?: string[];
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

VetExperience.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    portfolioId: { 
      type: DataTypes.INTEGER, 
      allowNull: false, 
      references: { model: 'VetPortfolios', key: 'id' }
    },
    title: { type: DataTypes.STRING, allowNull: false },
    company: { type: DataTypes.STRING, allowNull: false },
    startDate: { type: DataTypes.DATE, allowNull: true },
    endDate: { type: DataTypes.DATE, allowNull: true },
    current: { type: DataTypes.BOOLEAN, defaultValue: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    achievements: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'VetExperience',
    tableName: 'VetExperiences',
  }
);

VetExperience.belongsTo(VetPortfolio, { foreignKey: 'portfolioId', as: 'portfolio' });

export default VetExperience; 