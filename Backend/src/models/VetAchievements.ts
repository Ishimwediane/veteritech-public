import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import VetPortfolio from './VetPortfolio';

export interface VetAchievementsAttributes {
  id?: number;
  portfolioId: number;
  title: string;
  description?: string;
  year?: number;
  category: 'Award' | 'Publication' | 'Research' | 'Membership';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface VetAchievementsCreationAttributes extends Optional<VetAchievementsAttributes, 'id' | 'description' | 'year' | 'createdAt' | 'updatedAt'> {}

class VetAchievements extends Model<VetAchievementsAttributes, VetAchievementsCreationAttributes> implements VetAchievementsAttributes {
  public id!: number;
  public portfolioId!: number;
  public title!: string;
  public description?: string;
  public year?: number;
  public category!: 'Award' | 'Publication' | 'Research' | 'Membership';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

VetAchievements.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    portfolioId: { 
      type: DataTypes.INTEGER, 
      allowNull: false, 
      references: { model: 'VetPortfolios', key: 'id' }
    },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    year: { type: DataTypes.INTEGER, allowNull: true },
    category: { 
      type: DataTypes.ENUM('Award', 'Publication', 'Research', 'Membership'), 
      allowNull: false 
    },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'VetAchievements',
    tableName: 'VetAchievements',
  }
);

VetAchievements.belongsTo(VetPortfolio, { foreignKey: 'portfolioId', as: 'portfolio' });

export default VetAchievements; 