import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface TeamMemberAttributes {
  id?: number;
  name: string;
  title: string;
  image: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TeamMemberCreationAttributes extends Optional<TeamMemberAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class TeamMember extends Model<TeamMemberAttributes, TeamMemberCreationAttributes> implements TeamMemberAttributes {
  public id!: number;
  public name!: string;
  public title!: string;
  public image!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

TeamMember.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    title: { type: DataTypes.STRING, allowNull: false },
    image: { type: DataTypes.STRING, allowNull: false },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'TeamMember',
    tableName: 'TeamMembers',
  }
);

export default TeamMember; 