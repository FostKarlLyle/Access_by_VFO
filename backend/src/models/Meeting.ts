import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface MeetingAttributes {
  id: string
  title: string
  description: string
  organizerId: string
  roomId: string
  scheduledAt: Date
  startedAt: Date | null
  endedAt: Date | null
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
  agenda: object[]
  minutes: string | null
  recording: string | null
  createdAt: Date
  updatedAt: Date
}

interface MeetingCreationAttributes extends Optional<MeetingAttributes, 'id' | 'createdAt' | 'updatedAt' | 'startedAt' | 'endedAt' | 'minutes' | 'recording' | 'agenda'> {}

export class MeetingModel extends Model<MeetingAttributes, MeetingCreationAttributes> implements MeetingAttributes {
  public id!: string
  public title!: string
  public description!: string
  public organizerId!: string
  public roomId!: string
  public scheduledAt!: Date
  public startedAt!: Date | null
  public endedAt!: Date | null
  public status!: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
  public agenda!: object[]
  public minutes!: string | null
  public recording!: string | null
  public readonly createdAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    MeetingModel.init(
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
        organizerId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'organizer_id',
        },
        roomId: {
          type: DataTypes.STRING(50),
          allowNull: false,
          field: 'room_id',
        },
        scheduledAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'scheduled_at',
        },
        startedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'started_at',
        },
        endedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'ended_at',
        },
        status: {
          type: DataTypes.ENUM('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'),
          allowNull: false,
          defaultValue: 'SCHEDULED',
        },
        agenda: {
          type: DataTypes.JSONB,
          allowNull: false,
          defaultValue: [],
        },
        minutes: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        recording: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
      },
      {
        sequelize,
        tableName: 'meetings',
        modelName: 'Meeting',
      }
    )
    return MeetingModel
  }
}