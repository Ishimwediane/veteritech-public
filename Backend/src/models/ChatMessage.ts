import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import ChatSession from './ChatSession';
import Users from './user';

export interface ChatMessageAttributes {
  id?: number;
  sessionId: number;
  senderId: number;
  receiverId: number;
  content: string;
  read: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ChatMessageCreationAttributes extends Optional<ChatMessageAttributes, 'id' | 'read' | 'createdAt' | 'updatedAt'> {}

class ChatMessage extends Model<ChatMessageAttributes, ChatMessageCreationAttributes> implements ChatMessageAttributes {
  public id!: number;
  public sessionId!: number;
  public senderId!: number;
  public receiverId!: number;
  public content!: string;
  public read!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

ChatMessage.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    sessionId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'ChatSessions', key: 'id' } },
    senderId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
    receiverId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
    content: { type: DataTypes.TEXT, allowNull: false },
    read: { type: DataTypes.BOOLEAN, defaultValue: false },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: 'ChatMessage',
    tableName: 'ChatMessages',
  }
);

ChatMessage.belongsTo(ChatSession, { foreignKey: 'sessionId', as: 'session' });
ChatMessage.belongsTo(Users, { foreignKey: 'senderId', as: 'sender' });
ChatMessage.belongsTo(Users, { foreignKey: 'receiverId', as: 'receiver' });

export default ChatMessage; 