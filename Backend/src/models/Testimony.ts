import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface TestimonyAttributes {
  id?: number;
  content: string;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TestimonyCreationAttributes extends Optional<TestimonyAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Testimony extends Model<TestimonyAttributes, TestimonyCreationAttributes> implements TestimonyAttributes {
  public id!: number;
  public content!: string;
  public name!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Testimony.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    content: { type: DataTypes.TEXT, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'Testimony',
    tableName: 'Testimonies',
  }
);

export default Testimony; 