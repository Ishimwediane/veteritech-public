import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface FAQAttributes {
  id?: number;
  question: string;
  answer: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface FAQCreationAttributes extends Optional<FAQAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class FAQ extends Model<FAQAttributes, FAQCreationAttributes> implements FAQAttributes {
  public id!: number;
  public question!: string;
  public answer!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

FAQ.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    question: { type: DataTypes.STRING, allowNull: false },
    answer: { type: DataTypes.TEXT, allowNull: false },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'FAQ',
    tableName: 'FAQs',
  }
);

export default FAQ; 