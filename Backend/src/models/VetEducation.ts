import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import VetPortfolio from './VetPortfolio';

export interface VetEducationAttributes {
  id?: number;
  portfolioId: number;
  degree: string;
  institution: string;
  graduationYear?: number;
  gpa?: number;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface VetEducationCreationAttributes extends Optional<VetEducationAttributes, 'id' | 'graduationYear' | 'gpa' | 'description' | 'createdAt' | 'updatedAt'> {}

class VetEducation extends Model<VetEducationAttributes, VetEducationCreationAttributes> implements VetEducationAttributes {
  public id!: number;
  public portfolioId!: number;
  public degree!: string;
  public institution!: string;
  public graduationYear?: number;
  public gpa?: number;
  public description?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

VetEducation.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    portfolioId: { 
      type: DataTypes.INTEGER, 
      allowNull: false, 
      references: { model: 'VetPortfolios', key: 'id' }
    },
    degree: { type: DataTypes.STRING, allowNull: false },
    institution: { type: DataTypes.STRING, allowNull: false },
    graduationYear: { type: DataTypes.INTEGER, allowNull: true },
    gpa: { type: DataTypes.DECIMAL(3, 2), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'VetEducation',
    tableName: 'VetEducations',
  }
);

VetEducation.belongsTo(VetPortfolio, { foreignKey: 'portfolioId', as: 'portfolio' });

export default VetEducation; 