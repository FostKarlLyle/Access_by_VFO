import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface RiskSettingsAttributes {
  id: string
  userId: string
  riskPerTrade: number
  maxDailyLoss: number
  maxDrawdown: number
  maxOpenPositions: number
  maxLeverage: number
  defaultStopLoss: number
  defaultTakeProfit: number
  minRiskReward: number
  allowedPairs: string[]
  blockedPairs: string[]
  tradingHours: object
  createdAt: Date
  updatedAt: Date
}

interface RiskSettingsCreationAttributes extends Optional<RiskSettingsAttributes, 'id' | 'createdAt' | 'updatedAt' | 'allowedPairs' | 'blockedPairs' | 'tradingHours'> {}

export class RiskSettingsModel extends Model<RiskSettingsAttributes, RiskSettingsCreationAttributes> implements RiskSettingsAttributes {
  public id!: string
  public userId!: string
  public riskPerTrade!: number
  public maxDailyLoss!: number
  public maxDrawdown!: number
  public maxOpenPositions!: number
  public maxLeverage!: number
  public defaultStopLoss!: number
  public defaultTakeProfit!: number
  public minRiskReward!: number
  public allowedPairs!: string[]
  public blockedPairs!: string[]
  public tradingHours!: object
  public readonly createdAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    RiskSettingsModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        userId: {
          type: DataTypes.UUID,
          allowNull: false,
          unique: true,
          field: 'user_id',
        },
        riskPerTrade: {
          type: DataTypes.DECIMAL(5, 2),
          allowNull: false,
          defaultValue: 1.0,
          field: 'risk_per_trade',
        },
        maxDailyLoss: {
          type: DataTypes.DECIMAL(5, 2),
          allowNull: false,
          defaultValue: 5.0,
          field: 'max_daily_loss',
        },
        maxDrawdown: {
          type: DataTypes.DECIMAL(5, 2),
          allowNull: false,
          defaultValue: 10.0,
          field: 'max_drawdown',
        },
        maxOpenPositions: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 5,
          field: 'max_open_positions',
        },
        maxLeverage: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 100,
          field: 'max_leverage',
        },
        defaultStopLoss: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 20,
          field: 'default_stop_loss',
        },
        defaultTakeProfit: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 40,
          field: 'default_take_profit',
        },
        minRiskReward: {
          type: DataTypes.DECIMAL(3, 2),
          allowNull: false,
          defaultValue: 1.5,
          field: 'min_risk_reward',
        },
        allowedPairs: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: false,
          defaultValue: ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD', 'XAUUSD'],
          field: 'allowed_pairs',
        },
        blockedPairs: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: false,
          defaultValue: [],
          field: 'blocked_pairs',
        },
        tradingHours: {
          type: DataTypes.JSONB,
          allowNull: false,
          defaultValue: {
            enabled: true,
            start: '00:00',
            end: '23:59',
            timezone: 'WIB',
            excludeWeekends: true,
          },
          field: 'trading_hours',
        },
      },
      {
        sequelize,
        tableName: 'risk_settings',
        modelName: 'RiskSettings',
      }
    )
    return RiskSettingsModel
  }
}