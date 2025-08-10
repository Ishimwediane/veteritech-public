import { DataTypes, Model,Optional } from 'sequelize';
import sequelize from '../config/database';

interface UserAttributes {
  id?: number;
  name?:string;
  email: string;
  phoneNumber?: string; 
  password: string;
  role?: 'user' | 'admin' |'veterinarian' |'farmer';
   isVerified?: boolean;
   isActive?: boolean;
  specialization?:
    | 'Animal Production & Health'
    | 'Veterinary Public Health'
    | 'Small Animal Medicine'
    | 'Large Animal Medicine'
    | 'Poultry Health & Production'
    | 'Wildlife and Conservation Medicine'
    | 'Aquatic Animal Health'
    | 'Veterinary Laboratory Diagnostics'
    | 'Animal Reproduction and Artificial Insemination';
  availability?: string;
  address?: string;
}
type UserCreationAttributes = Optional<UserAttributes, 'id' | 'role' | 'name' >;

class Users extends Model<UserAttributes> implements UserAttributes {
  public id!: number;
  public name!:string
  public email!: string;
  public password!: string;
  public phoneNumber?: string;
  public role!: 'user' | 'admin' |'farmer' |'veterinarian';
  public isVerified!: boolean;
  public isActive!: boolean;
  public specialization?:
    | 'Animal Production & Health'
    | 'Veterinary Public Health'
    | 'Small Animal Medicine'
    | 'Large Animal Medicine'
    | 'Poultry Health & Production'
    | 'Wildlife and Conservation Medicine'
    | 'Aquatic Animal Health'
    | 'Veterinary Laboratory Diagnostics'
    | 'Animal Reproduction and Artificial Insemination';
  public availability?: string;
  public address?: string;
    public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Users.init(
  {
    name:{type:DataTypes.STRING,allowNull:true},
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
      phoneNumber: {
      type: DataTypes.STRING,
      allowNull: true, // Make it optional
      unique: false,   // Usually not unique, but can be set to true if required
    },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('user', 'admin','farmer','veterinarian'), defaultValue: 'user' },
    isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    specialization: {
      type: DataTypes.ENUM(
        'Animal Production & Health',
        'Veterinary Public Health',
        'Small Animal Medicine',
        'Large Animal Medicine',
        'Poultry Health & Production',
        'Wildlife and Conservation Medicine',
        'Aquatic Animal Health',
        'Veterinary Laboratory Diagnostics',
        'Animal Reproduction and Artificial Insemination'
      ),
      allowNull: true,
    },
    availability: { type: DataTypes.STRING, allowNull: true },
    address: { type: DataTypes.STRING, allowNull: true },
  },
  {
    sequelize,
    modelName: 'Users',
    tableName:'Users'
  }
);

export default Users;
