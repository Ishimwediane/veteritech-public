import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Users from './user';
import Job from './job';

export interface ReportAttributes {
  id?: number;
  jobTitle: string;
  animalTreated: string;
  ownerEmail: string;
  ownerLocation: string;
  diagnosis: string;
  treatmentDescription: string;
  vaccination?: string;
  createdBy: number; // veterinarian id
  jobId?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ReportCreationAttributes
  extends Optional<ReportAttributes, 'id' | 'vaccination' | 'jobId' | 'createdAt' | 'updatedAt'> {}

class Report extends Model<ReportAttributes, ReportCreationAttributes>
  implements ReportAttributes {
  public id!: number;
  public jobTitle!: string;
  public animalTreated!: string;
  public ownerEmail!: string;
  public ownerLocation!: string;
  public diagnosis!: string;
  public treatmentDescription!: string;
  public vaccination?: string;
  public createdBy!: number;
  public jobId?: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Report.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    jobTitle: { type: DataTypes.STRING, allowNull: false },
    animalTreated: { type: DataTypes.STRING, allowNull: false },
    ownerEmail: { type: DataTypes.STRING, allowNull: false },
    ownerLocation: { type: DataTypes.STRING, allowNull: false },
    diagnosis: { type: DataTypes.TEXT, allowNull: false },
    treatmentDescription: { type: DataTypes.TEXT, allowNull: false },
    vaccination: { type: DataTypes.STRING, allowNull: true },
    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'Users', key: 'id' },
    },
    jobId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'Jobs', key: 'id' },
    },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'Report',
    tableName: 'Reports',
  }
);

Report.belongsTo(Users, { foreignKey: 'createdBy', as: 'veterinarian' });
Report.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

export default Report;
