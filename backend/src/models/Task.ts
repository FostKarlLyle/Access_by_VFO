import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface TaskAttributes {
  id: string
  title: string
  description: string
  assignedTo: string
  assignedBy: string
  departmentId: string
  status: 'PENDING' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  result: object | null
  dependencies: string[]
  startedAt: Date | null
  completedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

interface TaskCreationAttributes extends Optional<TaskAttributes, 'id' | 'createdAt' | 'updatedAt' | 'result' | 'dependencies' | 'startedAt' | 'completedAt'> {}

export class TaskModel extends Model<TaskAttributes, TaskCreationAttributes> implements TaskAttributes {
  public id!: string
  public title!: string
  public description!: string
  public assignedTo!: string
  public assignedBy!: string
  public departmentId!: string
  public status!: 'PENDING' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  public priority!: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  public result!: object | null
  public dependencies!: string[]
  public startedAt!: Date | null
  public completedAt!: Date | null
  public readonly createdAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    TaskModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        title: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        assignedTo: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'assigned_to',
        },
        assignedBy: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'assigned_by',
        },
        departmentId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'department_id',
        },
        status: {
          type: DataTypes.ENUM('PENDING', 'IN_PROGRESS', 'REVIEW', 'COMPLETED', 'FAILED', 'CANCELLED'),
          allowNull: false,
          defaultValue: 'PENDING',
        },
        priority: {
          type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
          allowNull: false,
          defaultValue: 'MEDIUM',
        },
        result: {
          type: DataTypes.JSONB,
          allowNull: true,
        },
        dependencies: {
          type: DataTypes.ARRAY(DataTypes.UUID),
          allowNull: false,
          defaultValue: [],
        },
        startedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'started_at',
        },
        completedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'completed_at',
        },
      },
      {
        sequelize,
        tableName: 'tasks',
        modelName: 'Task',
      }
    )
    return TaskModel
  }
}