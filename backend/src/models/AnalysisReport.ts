import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface AnalysisReportAttributes {
  id: string
  pair: string
  timeframe: string
  currentPrice: number
  trend: 'BULLISH' | 'BEARISH' | 'NEUTRAL' | 'RANGING'
  marketStructure: 'TRENDING_UP' | 'TRENDING_DOWN' | 'RANGING' | 'BREAKOUT' | 'REVERSAL' | 'CONSOLIDATION'
  entryZoneMin: number
  entryZoneMax: number
  entryZoneOptimal: number
  stopLoss: number
  takeProfit: number
  riskRewardRatio: number
  explanation: string
  confidenceScore: number
  invalidatingConditions: string[]
  createdBy: string
  type: 'TECHNICAL' | 'FUNDAMENTAL' | 'COMBINED' | 'AI_GENERATED'
  createdAt: Date
  updatedAt: Date
}

interface AnalysisReportCreationAttributes extends Optional<AnalysisReportAttributes, 'id' | 'createdAt' | 'updatedAt' | 'invalidatingConditions'> {}

export class AnalysisReportModel extends Model<AnalysisReportAttributes, AnalysisReportCreationAttributes> implements AnalysisReportAttributes {
  public id!: string
  public pair!: string
  public timeframe!: string
  public currentPrice!: number
  public trend!: 'BULLISH' | 'BEARISH' | 'NEUTRAL' | 'RANGING'
  public marketStructure!: 'TRENDING_UP' | 'TRENDING_DOWN' | 'RANGING' | 'BREAKOUT' | 'REVERSAL' | 'CONSOLIDATION'
  public entryZoneMin!: number
  public entryZoneMax!: number
  public entryZoneOptimal!: number
  public stopLoss!: number
  public takeProfit!: number
  public riskRewardRatio!: number
  public explanation!: string
  public confidenceScore!: number
  public invalidatingConditions!: string[]
  public createdBy!: string
  public type!: 'TECHNICAL' | 'FUNDAMENTAL' | 'COMBINED' | 'AI_GENERATED'
  public readonly createdAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    AnalysisReportModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        pair: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
        timeframe: {
          type: DataTypes.STRING(10),
          allowNull: false,
        },
        currentPrice: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
          field: 'current_price',
        },
        trend: {
          type: DataTypes.ENUM('BULLISH', 'BEARISH', 'NEUTRAL', 'RANGING'),
          allowNull: false,
        },
        marketStructure: {
          type: DataTypes.ENUM('TRENDING_UP', 'TRENDING_DOWN', 'RANGING', 'BREAKOUT', 'REVERSAL', 'CONSOLIDATION'),
          allowNull: false,
          field: 'market_structure',
        },
        entryZoneMin: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
          field: 'entry_zone_min',
        },
        entryZoneMax: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
          field: 'entry_zone_max',
        },
        entryZoneOptimal: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
          field: 'entry_zone_optimal',
        },
        stopLoss: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
          field: 'stop_loss',
        },
        takeProfit: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: false,
          field: 'take_profit',
        },
        riskRewardRatio: {
          type: DataTypes.DECIMAL(5, 2),
          allowNull: false,
          field: 'risk_reward_ratio',
        },
        explanation: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        confidenceScore: {
          type: DataTypes.DECIMAL(5, 2),
          allowNull: false,
          field: 'confidence_score',
        },
        invalidatingConditions: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: false,
          defaultValue: [],
          field: 'invalidating_conditions',
        },
        createdBy: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'created_by',
        },
        type: {
          type: DataTypes.ENUM('TECHNICAL', 'FUNDAMENTAL', 'COMBINED', 'AI_GENERATED'),
          allowNull: false,
        },
      },
      {
        sequelize,
        tableName: 'analysis_reports',
        modelName: 'AnalysisReport',
        indexes: [
          { fields: ['pair', 'timeframe'] },
          { fields: ['created_by'] },
          { fields: ['created_at'] },
        ],
      }
    )
    return AnalysisReportModel
  }
}