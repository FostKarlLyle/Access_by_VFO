import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface ConversationAttributes {
  id: string
  type: 'DIRECT' | 'GROUP' | 'MEETING' | 'TASK_DISCUSSION'
  title: string | null
  createdAt: Date
  updatedAt: Date
}

interface ConversationCreationAttributes extends Optional<ConversationAttributes, 'id' | 'createdAt' | 'updatedAt' | 'title'> {}

export class ConversationModel extends Model<ConversationAttributes, ConversationCreationAttributes> implements ConversationAttributes {
  public id!: string
  public type!: 'DIRECT' | 'GROUP' | 'MEETING' | 'TASK_DISCUSSION'
  public title!: string | null
  public readonly createdAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    ConversationModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        type: {
          type: DataTypes.ENUM('DIRECT', 'GROUP', 'MEETING', 'TASK_DISCUSSION'),
          allowNull: false,
          defaultValue: 'DIRECT',
        },
        title: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
      },
      {
        sequelize,
        tableName: 'conversations',
        modelName: 'Conversation',
      }
    )
    return ConversationModel
  }
}