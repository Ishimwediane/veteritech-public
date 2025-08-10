import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Users from './user';

export interface UserReportAttributes {
  id?: number;
  reporterId: number;
  reportedUserId: number;
  reason: string;
  description?: string;
  photo?: string;
  file?: string;
  status?: 'pending' | 'reviewed' | 'resolved';
  createdAt?: Date;
}

export interface UserReportCreationAttributes
  extends Optional<UserReportAttributes, 'id' | 'description' | 'photo' | 'file' | 'status' | 'createdAt'> {}

class UserReport extends Model<UserReportAttributes, UserReportCreationAttributes>
  implements UserReportAttributes {
  public id!: number;
  public reporterId!: number;
  public reportedUserId!: number;
  public reason!: string;
  public description?: string;
  public photo?: string;
  public file?: string;
  public status!: 'pending' | 'reviewed' | 'resolved';
  public readonly createdAt!: Date;
}

UserReport.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    reporterId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'Users', key: 'id' },
    },
    reportedUserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'Users', key: 'id' },
    },
    reason: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    photo: { type: DataTypes.STRING, allowNull: true },
    file: { type: DataTypes.STRING, allowNull: true },
    status: {
      type: DataTypes.ENUM('pending', 'reviewed', 'resolved'),
      allowNull: false,
      defaultValue: 'pending',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: 'UserReport',
    tableName: 'UserReports',
    updatedAt: false,
  }
);

UserReport.belongsTo(Users, { foreignKey: 'reporterId', as: 'reporter' });
UserReport.belongsTo(Users, { foreignKey: 'reportedUserId', as: 'reportedUser' });

export default UserReport;
