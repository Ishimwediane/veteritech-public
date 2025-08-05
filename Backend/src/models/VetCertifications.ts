import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import VetPortfolio from './VetPortfolio';

export interface VetCertificationsAttributes {
  id?: number;
  portfolioId: number;
  name: string;
  issuingOrganization: string;
  issueDate?: Date;
  expiryDate?: Date;
  credentialId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface VetCertificationsCreationAttributes extends Optional<VetCertificationsAttributes, 'id' | 'issueDate' | 'expiryDate' | 'credentialId' | 'createdAt' | 'updatedAt'> {}

class VetCertifications extends Model<VetCertificationsAttributes, VetCertificationsCreationAttributes> implements VetCertificationsAttributes {
  public id!: number;
  public portfolioId!: number;
  public name!: string;
  public issuingOrganization!: string;
  public issueDate?: Date;
  public expiryDate?: Date;
  public credentialId?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

VetCertifications.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    portfolioId: { 
      type: DataTypes.INTEGER, 
      allowNull: false, 
      references: { model: 'VetPortfolios', key: 'id' }
    },
    name: { type: DataTypes.STRING, allowNull: false },
    issuingOrganization: { type: DataTypes.STRING, allowNull: false },
    issueDate: { type: DataTypes.DATE, allowNull: true },
    expiryDate: { type: DataTypes.DATE, allowNull: true },
    credentialId: { type: DataTypes.STRING, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'VetCertifications',
    tableName: 'VetCertifications',
  }
);

VetCertifications.belongsTo(VetPortfolio, { foreignKey: 'portfolioId', as: 'portfolio' });

export default VetCertifications; 