import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Users from './user';

export interface VetRatingAttributes {
  id?: number;
  veterinarianId: number;
  farmerId: number;
  rating: number;
  comment?: string;
  createdAt?: Date;
}

export interface VetRatingCreationAttributes extends Optional<VetRatingAttributes, 'id' | 'comment' | 'createdAt'> {}

class VetRating extends Model<VetRatingAttributes, VetRatingCreationAttributes> implements VetRatingAttributes {
  public id!: number;
  public veterinarianId!: number;
  public farmerId!: number;
  public rating!: number;
  public comment?: string;
  public readonly createdAt!: Date;
}

VetRating.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    veterinarianId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
    farmerId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
    rating: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
    comment: { type: DataTypes.TEXT, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'VetRating',
    tableName: 'VetRatings',
    updatedAt: false,
  }
);

VetRating.belongsTo(Users, { foreignKey: 'veterinarianId', as: 'veterinarian' });
VetRating.belongsTo(Users, { foreignKey: 'farmerId', as: 'farmer' });

export default VetRating; 