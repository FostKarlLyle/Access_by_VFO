import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface PositionAttributes {
  id: string
  accountId: string
  symbol: string
  side: 'LONG' | 'SHORT'
  volume: number
  openPrice: number
  currentPrice: number
  stopLoss: number | null
  takeProfit: number | null
  unrealizedPL: number
  realizedPL: number
  commission: number
  swap: number
  margin: number
  brokerPositionId: string | null
  openedAt: Date
  updatedAt: Date
}

interface PositionCreationAttributes extends Optional<PositionAttributes, 'id' | 'createdAt' | 'updatedAt' | 'stopLoss' | 'takeProfit' | 'unrealizedPL' | 'realizedPL' | 'commission' | 'swap' | 'brokerPositionId'> {}

export class PositionModel extends Model<PositionAttributes, PositionCreationAttributes> implements PositionAttributes {
  public id!: string
  public accountId!: string
  public symbol!: string
  public side!: 'LONG' | 'SHORT'
  public volume!: number
  public openPrice!: number
  public currentPrice!: number
  public stopLoss!: number | null
  public takeProfit!: number | null
  public unrealizedPL!: number
  public realizedPL!: number
  public commission!: number
  public swap!: number
  public margin!: number
  public brokerPositionId!: string | null
  public openedAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    PositionModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        accountId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'account_id',
        },
        symbol: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
        side: {
          type: DataTypes.ENUM('LONG', 'SHORT'),
          allowNull: false,
        },
        volume: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
        },
        openPrice: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
          field: 'open_price',
        },
        currentPrice: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
          field: 'current_price',
        },
        stopLoss: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: true,
          field: 'stop_loss',
        },
        takeProfit: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: true,
          field: 'take_profit',
        },
        unrealizedPL: {
          type: DataTypes.DECIMAL(20, 2),
          allowNull: false,
          defaultValue: 0,
          field: 'unrealized_pl',
        },
        realizedPL: {
          type: DataTypes.DECIMAL(20, 2),
          allowNull: false,
          defaultValue: 0,
          field: 'realized_pl',
        },
        commission: {
          type: DataTypes.DECIMAL(20, 2),
          allowNull: false,
          defaultValue: 0,
        },
        swap: {
          type: DataTypes.DECIMAL(20, 2),
          allowNull: false,
          defaultValue: 0,
        },
        margin: {
          type: DataTypes.DECIMAL(20, 2),
          allowNull: false,
          defaultValue: 0,
        },
        brokerPositionId: {
          type: DataTypes.STRING(100),
          allowNull: true,
          field: 'broker_position_id',
        },
        openedAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'opened_at',
        },
      },
      {
        sequelize,
        tableName: 'positions',
        modelName: 'Position',
        indexes: [
          { fields: ['account_id', 'symbol'] },
          { fields: ['broker_position_id'] },
        ],
      }
    )
    return PositionModel
  }
}