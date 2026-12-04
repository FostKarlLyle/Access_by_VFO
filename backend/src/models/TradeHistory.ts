import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface TradeHistoryAttributes {
  id: string
  accountId: string
  symbol: string
  side: 'LONG' | 'SHORT'
  volume: number
  openPrice: number
  closePrice: number
  openTime: Date
  closeTime: Date
  profit: number
  commission: number
  swap: number
  strategyId: string | null
  tags: string[]
  createdAt: Date
  updatedAt: Date
}

interface TradeHistoryCreationAttributes extends Optional<TradeHistoryAttributes, 'id' | 'createdAt' | 'updatedAt' | 'strategyId' | 'tags'> {}

export class TradeHistoryModel extends Model<TradeHistoryAttributes, TradeHistoryCreationAttributes> implements TradeHistoryAttributes {
  public id!: string
  public accountId!: string
  public symbol!: string
  public side!: 'LONG' | 'SHORT'
  public volume!: number
  public openPrice!: number
  public closePrice!: number
  public openTime!: Date
  public closeTime!: Date
  public profit!: number
  public commission!: number
  public swap!: number
  public strategyId!: string | null
  public tags!: string[]
  public readonly createdAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    TradeHistoryModel.init(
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
        closePrice: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
          field: 'close_price',
        },
        openTime: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'open_time',
        },
        closeTime: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'close_time',
        },
        profit: {
          type: DataTypes.DECIMAL(20, 2),
          allowNull: false,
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
        strategyId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: 'strategy_id',
        },
        tags: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: false,
          defaultValue: [],
        },
      },
      {
        sequelize,
        tableName: 'trade_history',
        modelName: 'TradeHistory',
        indexes: [
          { fields: ['account_id', 'close_time'] },
          { fields: ['symbol'] },
          { fields: ['strategy_id'] },
        ],
      }
    )
    return TradeHistoryModel
  }
}