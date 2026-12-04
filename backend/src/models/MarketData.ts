import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface MarketDataAttributes {
  id: string
  symbol: string
  timeframe: string
  timestamp: Date
  open: number
  high: number
  low: number
  close: number
  volume: number
  spread: number
  createdAt: Date
}

interface MarketDataCreationAttributes extends Optional<MarketDataAttributes, 'id' | 'createdAt' | 'volume'> {}

export class MarketDataModel extends Model<MarketDataAttributes, MarketDataCreationAttributes> implements MarketDataAttributes {
  public id!: string
  public symbol!: string
  public timeframe!: string
  public timestamp!: Date
  public open!: number
  public high!: number
  public low!: number
  public close!: number
  public volume!: number
  public spread!: number
  public readonly createdAt!: Date

  static initModel(sequelize: any) {
    MarketDataModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        symbol: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
        timeframe: {
          type: DataTypes.STRING(10),
          allowNull: false,
        },
        timestamp: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        open: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
        },
        high: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
        },
        low: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
        },
        close: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
        },
        volume: {
          type: DataTypes.BIGINT,
          allowNull: false,
          defaultValue: 0,
        },
        spread: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
          defaultValue: 0,
        },
      },
      {
        sequelize,
        tableName: 'market_data',
        modelName: 'MarketData',
        indexes: [
          { fields: ['symbol', 'timeframe', 'timestamp'], unique: true },
          { fields: ['timestamp'] },
        ],
      }
    )
    return MarketDataModel
  }
}