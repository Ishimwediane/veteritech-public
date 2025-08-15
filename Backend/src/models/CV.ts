import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface CVAttributes {
  id?: number;
  userId: number;
  fileUrl?: string;
  parsedData: object;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CVCreationAttributes extends Optional<CVAttributes, 'id' | 'fileUrl' | 'createdAt' | 'updatedAt'> {}

class CV extends Model<CVAttributes, CVCreationAttributes> implements CVAttributes {
  public id!: number;
  public userId!: number;
  public fileUrl?: string;
  public parsedData!: object;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

CV.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    fileUrl: { type: DataTypes.STRING, allowNull: true },
    parsedData: { type: DataTypes.JSONB, allowNull: false },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'CV',
    tableName: 'CVs',
  }
);

export default CV;