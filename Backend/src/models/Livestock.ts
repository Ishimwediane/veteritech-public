import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Users from './user';

export interface LivestockAttributes {
  id?: number;
  farmerId: number;
  animalType: string;
  quantity: number;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LivestockCreationAttributes extends Optional<LivestockAttributes, 'id' | 'description' | 'createdAt' | 'updatedAt'> {}

class Livestock extends Model<LivestockAttributes, LivestockCreationAttributes> implements LivestockAttributes {
  public id!: number;
  public farmerId!: number;
  public animalType!: string;
  public quantity!: number;
  public description?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Livestock.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    farmerId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
    animalType: { type: DataTypes.STRING, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'Livestock',
    tableName: 'Livestocks',
  }
);

Livestock.belongsTo(Users, { foreignKey: 'farmerId', as: 'farmer' });

export default Livestock; 