import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface ActivityLogAttributes {
  id: string
  userId: string | null
  employeeId: string | null
  action: string
  entityType: string
  entityId: string | null
  metadata: object | null
  ipAddress: string | null
  userAgent: string | null
  createdAt: Date
}

interface ActivityLogCreationAttributes extends Optional<ActivityLogAttributes, 'id' | 'createdAt' | 'userId' | 'employeeId' | 'entityId' | 'metadata' | 'ipAddress' | 'userAgent'> {}

export class ActivityLogModel extends Model<ActivityLogAttributes, ActivityLogCreationAttributes> implements ActivityLogAttributes {
  public id!: string
  public userId!: string | null
  public employeeId!: string | null
  public action!: string
  public entityType!: string
  public entityId!: string | null
  public metadata!: object | null
  public ipAddress!: string | null
  public userAgent!: string | null
  public readonly createdAt!: Date

  static initModel(sequelize: any) {
    ActivityLogModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        userId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: 'user_id',
        },
        employeeId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: 'employee_id',
        },
        action: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        entityType: {
          type: DataTypes.STRING(50),
          allowNull: false,
          field: 'entity_type',
        },
        entityId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: 'entity_id',
        },
        metadata: {
          type: DataTypes.JSONB,
          allowNull: true,
        },
        ipAddress: {
          type: DataTypes.STRING(45),
          allowNull: true,
          field: 'ip_address',
        },
        userAgent: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'user_agent',
        },
      },
      {
        sequelize,
        tableName: 'activity_logs',
        modelName: 'ActivityLog',
        indexes: [
          { fields: ['user_id'] },
          { fields: ['employee_id'] },
          { fields: ['entity_type', 'entity_id'] },
          { fields: ['created_at'] },
        ],
      }
    )
    return ActivityLogModel
  }
}