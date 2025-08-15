import { DataTypes, Model, type Optional } from "sequelize"
import sequelize from "../config/database"
import Users from "./user"

export interface ChatSessionAttributes {
  id?: number
  farmerId: number
  veterinarianId: number
  farmerOnline?: boolean
  veterinarianOnline?: boolean
  farmerLastSeen?: Date
  veterinarianLastSeen?: Date
  farmerUnreadCount?: number
  veterinarianUnreadCount?: number
  createdAt?: Date
  updatedAt?: Date
}

export interface ChatSessionCreationAttributes
  extends Optional<
    ChatSessionAttributes,
    | "id"
    | "farmerOnline"
    | "veterinarianOnline"
    | "farmerLastSeen"
    | "veterinarianLastSeen"
    | "farmerUnreadCount"
    | "veterinarianUnreadCount"
    | "createdAt"
    | "updatedAt"
  > {}

class ChatSession extends Model<ChatSessionAttributes, ChatSessionCreationAttributes> implements ChatSessionAttributes {
  public id!: number
  public farmerId!: number
  public veterinarianId!: number
  public farmerOnline!: boolean
  public veterinarianOnline!: boolean
  public farmerLastSeen!: Date
  public veterinarianLastSeen!: Date
  public farmerUnreadCount!: number
  public veterinarianUnreadCount!: number
  public readonly createdAt!: Date
  public readonly updatedAt!: Date
}

ChatSession.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    farmerId: { type: DataTypes.INTEGER, allowNull: false, references: { model: "Users", key: "id" } },
    veterinarianId: { type: DataTypes.INTEGER, allowNull: false, references: { model: "Users", key: "id" } },
    farmerOnline: { type: DataTypes.BOOLEAN, defaultValue: false },
    veterinarianOnline: { type: DataTypes.BOOLEAN, defaultValue: false },
    farmerLastSeen: { type: DataTypes.DATE, allowNull: true },
    veterinarianLastSeen: { type: DataTypes.DATE, allowNull: true },
    farmerUnreadCount: { type: DataTypes.INTEGER, defaultValue: 0 },
    veterinarianUnreadCount: { type: DataTypes.INTEGER, defaultValue: 0 },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    modelName: "ChatSession",
    tableName: "ChatSessions",
  },
)

ChatSession.belongsTo(Users, { foreignKey: "farmerId", as: "farmer" })
ChatSession.belongsTo(Users, { foreignKey: "veterinarianId", as: "veterinarian" })

export default ChatSession
