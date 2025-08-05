import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import VetPortfolio from './VetPortfolio';

export interface VetSkillsAttributes {
  id?: number;
  portfolioId: number;
  skillName: string;
  category: 'Technical' | 'Clinical' | 'Specialization';
  proficiencyLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface VetSkillsCreationAttributes extends Optional<VetSkillsAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class VetSkills extends Model<VetSkillsAttributes, VetSkillsCreationAttributes> implements VetSkillsAttributes {
  public id!: number;
  public portfolioId!: number;
  public skillName!: string;
  public category!: 'Technical' | 'Clinical' | 'Specialization';
  public proficiencyLevel!: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

VetSkills.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    portfolioId: { 
      type: DataTypes.INTEGER, 
      allowNull: false, 
      references: { model: 'VetPortfolios', key: 'id' }
    },
    skillName: { type: DataTypes.STRING, allowNull: false },
    category: { 
      type: DataTypes.ENUM('Technical', 'Clinical', 'Specialization'), 
      allowNull: false 
    },
    proficiencyLevel: { 
      type: DataTypes.ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert'), 
      allowNull: false 
    },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'VetSkills',
    tableName: 'VetSkills',
  }
);

VetSkills.belongsTo(VetPortfolio, { foreignKey: 'portfolioId', as: 'portfolio' });

export default VetSkills; 