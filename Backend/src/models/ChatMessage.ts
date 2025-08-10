import { DataTypes, Model, type Optional } from "sequelize"
import sequelize from "../config/database"
import ChatSession from "./ChatSession"
import Users from "./user"

export interface ChatMessageAttributes {
  id?: number
  sessionId: number
  senderId: number
  receiverId: number
  content: string
  messageType?: "text" | "photo" | "file"
  photo?: string
  file?: string
  fileName?: string
  fileSize?: number
  read: boolean
  createdAt?: Date
  updatedAt?: Date
  // Virtual properties added by Sequelize associations
  session?: any
  sender?: any
  receiver?: any
}

export interface ChatMessageCreationAttributes
  extends Optional<
    ChatMessageAttributes,
    "id" | "messageType" | "photo" | "file" | "fileName" | "fileSize" | "read" | "createdAt" | "updatedAt"
  > {}

class ChatMessage extends Model<ChatMessageAttributes, ChatMessageCreationAttributes> implements ChatMessageAttributes {
  public id!: number
  public sessionId!: number
  public senderId!: number
  public receiverId!: number
  public content!: string
  public messageType!: "text" | "photo" | "file"
  public photo?: string
  public file?: string
  public fileName?: string
  public fileSize?: number
  public read!: boolean
  public readonly createdAt!: Date
  public readonly updatedAt!: Date
  // Virtual properties added by Sequelize associations
  public session?: any
  public sender?: any
  public receiver?: any
}

ChatMessage.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    sessionId: { type: DataTypes.INTEGER, allowNull: false, references: { model: "ChatSessions", key: "id" } },
    senderId: { type: DataTypes.INTEGER, allowNull: false, references: { model: "Users", key: "id" } },
    receiverId: { type: DataTypes.INTEGER, allowNull: false, references: { model: "Users", key: "id" } },
    content: { type: DataTypes.TEXT, allowNull: false },
    messageType: {
      type: DataTypes.ENUM("text", "photo", "file"),
      allowNull: false,
      defaultValue: "text",
    },
    photo: { type: DataTypes.STRING, allowNull: true },
    file: { type: DataTypes.STRING, allowNull: true },
    fileName: { type: DataTypes.STRING, allowNull: true },
    fileSize: { type: DataTypes.INTEGER, allowNull: true },
    read: { type: DataTypes.BOOLEAN, defaultValue: false },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: "ChatMessage",
    tableName: "ChatMessages",
  },
)

ChatMessage.belongsTo(ChatSession, { foreignKey: "sessionId", as: "session" })
ChatMessage.belongsTo(Users, { foreignKey: "senderId", as: "sender" })
ChatMessage.belongsTo(Users, { foreignKey: "receiverId", as: "receiver" })

export default ChatMessage
