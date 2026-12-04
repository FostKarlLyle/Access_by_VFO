import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface MessageAttributes {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  senderRole: string
  content: string
  type: 'TEXT' | 'TASK_ASSIGNMENT' | 'TASK_RESULT' | 'REPORT' | 'ALERT' | 'SYSTEM'
  metadata: object | null
  readBy: string[]
  createdAt: Date
}

interface MessageCreationAttributes extends Optional<MessageAttributes, 'id' | 'createdAt' | 'metadata' | 'readBy'> {}

export class MessageModel extends Model<MessageAttributes, MessageCreationAttributes> implements MessageAttributes {
  public id!: string
  public conversationId!: string
  public senderId!: string
  public senderName!: string
  public senderRole!: string
  public content!: string
  public type!: 'TEXT' | 'TASK_ASSIGNMENT' | 'TASK_RESULT' | 'REPORT' | 'ALERT' | 'SYSTEM'
  public metadata!: object | null
  public readBy!: string[]
  public readonly createdAt!: Date

  static initModel(sequelize: any) {
    MessageModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        conversationId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'conversation_id',
        },
        senderId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'sender_id',
        },
        senderName: {
          type: DataTypes.STRING(100),
          allowNull: false,
          field: 'sender_name',
        },
        senderRole: {
          type: DataTypes.STRING(50),
          allowNull: false,
          field: 'sender_role',
        },
        content: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        type: {
          type: DataTypes.ENUM('TEXT', 'TASK_ASSIGNMENT', 'TASK_RESULT', 'REPORT', 'ALERT', 'SYSTEM'),
          allowNull: false,
          defaultValue: 'TEXT',
        },
        metadata: {
          type: DataTypes.JSONB,
          allowNull: true,
        },
        readBy: {
          type: DataTypes.ARRAY(DataTypes.UUID),
          allowNull: false,
          defaultValue: [],
          field: 'read_by',
        },
      },
      {
        sequelize,
        tableName: 'messages',
        modelName: 'Message',
      }
    )
    return MessageModel
  }
}