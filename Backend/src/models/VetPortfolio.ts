import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Users from './user';
import VetEducation from './VetEducation';

export interface VetPortfolioAttributes {
  id?: number;
  userId: number;
  summary?: string;
  bio?: string;
  yearsOfExperience?: number;
  specializations?: string[];
  languages?: string[];
  availability?: string;
  hourlyRate?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface VetPortfolioCreationAttributes extends Optional<VetPortfolioAttributes, 'id' | 'summary' | 'bio' | 'yearsOfExperience' | 'specializations' | 'languages' | 'availability' | 'hourlyRate' | 'createdAt' | 'updatedAt'> {}

class VetPortfolio extends Model<VetPortfolioAttributes, VetPortfolioCreationAttributes> implements VetPortfolioAttributes {
  public id!: number;
  public userId!: number;
  public summary?: string;
  public bio?: string;
  public yearsOfExperience?: number;
  public specializations?: string[];
  public languages?: string[];
  public availability?: string;
  public hourlyRate?: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

VetPortfolio.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { 
      type: DataTypes.INTEGER, 
      allowNull: false, 
      references: { model: 'Users', key: 'id' },
      unique: true
    },
    summary: { type: DataTypes.TEXT, allowNull: true },
    bio: { type: DataTypes.TEXT, allowNull: true },
    yearsOfExperience: { type: DataTypes.INTEGER, allowNull: true },
    specializations: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: true },
    languages: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: true },
    availability: { type: DataTypes.STRING, allowNull: true },
    hourlyRate: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'VetPortfolio',
    tableName: 'VetPortfolios',
  }
);

VetPortfolio.belongsTo(Users, { foreignKey: 'userId', as: 'user' });
VetPortfolio.hasMany(VetEducation, { foreignKey: 'portfolioId', as: 'education' });

export default VetPortfolio; 