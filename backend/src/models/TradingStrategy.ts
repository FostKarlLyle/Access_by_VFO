import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface TradingStrategyAttributes {
  id: string
  name: string
  description: string
  type: 'TREND_FOLLOWING' | 'MEAN_REVERSION' | 'BREAKOUT' | 'SCALPING' | 'SWING' | 'POSITION' | 'ARBITRAGE' | 'AI_DRIVEN'
  parameters: object
  performance: object
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

interface TradingStrategyCreationAttributes extends Optional<TradingStrategyAttributes, 'id' | 'createdAt' | 'updatedAt' | 'isActive' | 'performance'> {}

export class TradingStrategyModel extends Model<TradingStrategyAttributes, TradingStrategyCreationAttributes> implements TradingStrategyAttributes {
  public id!: string
  public name!: string
  public description!: string
  public type!: 'TREND_FOLLOWING' | 'MEAN_REVERSION' | 'BREAKOUT' | 'SCALPING' | 'SWING' | 'POSITION' | 'ARBITRAGE' | 'AI_DRIVEN'
  public parameters!: object
  public performance!: object
  public isActive!: boolean
  public readonly createdAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    TradingStrategyModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        type: {
          type: DataTypes.ENUM('TREND_FOLLOWING', 'MEAN_REVERSION', 'BREAKOUT', 'SCALPING', 'SWING', 'POSITION', 'ARBITRAGE', 'AI_DRIVEN'),
          allowNull: false,
        },
        parameters: {
          type: DataTypes.JSONB,
          allowNull: false,
          defaultValue: {},
        },
        performance: {
          type: DataTypes.JSONB,
          allowNull: false,
          defaultValue: {
            totalTrades: 0,
            winRate: 0,
            profitFactor: 0,
            expectancy: 0,
            maxDrawdown: 0,
            sharpeRatio: 0,
            avgWin: 0,
            avgLoss: 0,
            bestTrade: 0,
            worstTrade: 0,
          },
        },
        isActive: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'is_active',
        },
      },
      {
        sequelize,
        tableName: 'trading_strategies',
        modelName: 'TradingStrategy',
      }
    )
    return TradingStrategyModel
  }
}