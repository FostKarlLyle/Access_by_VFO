import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface EmployeeAttributes {
  id: string
  userId: string | null
  name: string
  avatar: string
  role: 'CEO' | 'MARKET_ANALYST' | 'TECHNICAL_ANALYST' | 'FUNDAMENTAL_ANALYST' | 'NEWS_RESEARCHER' | 'RISK_MANAGER' | 'TRADER' | 'DATA_SCIENTIST'
  departmentId: string
  roomId: string
  description: string
  skills: string[]
  status: 'IDLE' | 'WORKING' | 'ANALYZING' | 'RESEARCHING' | 'REPORTING' | 'IN_MEETING' | 'OFFLINE'
  currentTaskId: string | null
  position: number[]
  rotation: number[]
  animationState: 'IDLE' | 'WORKING' | 'TYPING' | 'WALKING' | 'STANDING' | 'INTERACTING' | 'MEETING'
  performance: object
  createdAt: Date
  updatedAt: Date
}

interface EmployeeCreationAttributes extends Optional<EmployeeAttributes, 'id' | 'createdAt' | 'updatedAt' | 'userId' | 'currentTaskId' | 'skills' | 'performance' | 'position' | 'rotation' | 'animationState'> {}

export class EmployeeModel extends Model<EmployeeAttributes, EmployeeCreationAttributes> implements EmployeeAttributes {
  public id!: string
  public userId!: string | null
  public name!: string
  public avatar!: string
  public role!: 'CEO' | 'MARKET_ANALYST' | 'TECHNICAL_ANALYST' | 'FUNDAMENTAL_ANALYST' | 'NEWS_RESEARCHER' | 'RISK_MANAGER' | 'TRADER' | 'DATA_SCIENTIST'
  public departmentId!: string
  public roomId!: string
  public description!: string
  public skills!: string[]
  public status!: 'IDLE' | 'WORKING' | 'ANALYZING' | 'RESEARCHING' | 'REPORTING' | 'IN_MEETING' | 'OFFLINE'
  public currentTaskId!: string | null
  public position!: number[]
  public rotation!: number[]
  public animationState!: 'IDLE' | 'WORKING' | 'TYPING' | 'WALKING' | 'STANDING' | 'INTERACTING' | 'MEETING'
  public performance!: object
  public readonly createdAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    EmployeeModel.init(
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
        name: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        avatar: {
          type: DataTypes.STRING(500),
          allowNull: true,
          defaultValue: '',
        },
        role: {
          type: DataTypes.ENUM('CEO', 'MARKET_ANALYST', 'TECHNICAL_ANALYST', 'FUNDAMENTAL_ANALYST', 'NEWS_RESEARCHER', 'RISK_MANAGER', 'TRADER', 'DATA_SCIENTIST'),
          allowNull: false,
        },
        departmentId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'department_id',
        },
        roomId: {
          type: DataTypes.STRING(50),
          allowNull: false,
          field: 'room_id',
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        skills: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: false,
          defaultValue: [],
        },
        status: {
          type: DataTypes.ENUM('IDLE', 'WORKING', 'ANALYZING', 'RESEARCHING', 'REPORTING', 'IN_MEETING', 'OFFLINE'),
          allowNull: false,
          defaultValue: 'IDLE',
        },
        currentTaskId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: 'current_task_id',
        },
        position: {
          type: DataTypes.ARRAY(DataTypes.FLOAT),
          allowNull: false,
          defaultValue: [0, 0, 0],
        },
        rotation: {
          type: DataTypes.ARRAY(DataTypes.FLOAT),
          allowNull: false,
          defaultValue: [0, 0, 0],
        },
        animationState: {
          type: DataTypes.ENUM('IDLE', 'WORKING', 'TYPING', 'WALKING', 'STANDING', 'INTERACTING', 'MEETING'),
          allowNull: false,
          defaultValue: 'IDLE',
          field: 'animation_state',
        },
        performance: {
          type: DataTypes.JSONB,
          allowNull: false,
          defaultValue: {
            tasksCompleted: 0,
            accuracyRate: 0,
            avgCompletionTime: 0,
            lastActive: new Date(),
          },
        },
      },
      {
        sequelize,
        tableName: 'employees',
        modelName: 'Employee',
      }
    )
    return EmployeeModel
  }
}