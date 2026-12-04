import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface OrderAttributes {
  id: string
  accountId: string
  symbol: string
  type: 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT'
  side: 'BUY' | 'SELL'
  volume: number
  price: number | null
  stopLoss: number | null
  takeProfit: number | null
  magicNumber: number
  comment: string
  status: 'PENDING' | 'FILLED' | 'PARTIALLY_FILLED' | 'CANCELLED' | 'REJECTED' | 'EXPIRED'
  filledPrice: number | null
  filledVolume: number
  commission: number
  swap: number
  profit: number
  brokerOrderId: string | null
  expiresAt: Date | null
  createdAt: Date
  filledAt: Date | null
  updatedAt: Date
}

interface OrderCreationAttributes extends Optional<OrderAttributes, 'id' | 'createdAt' | 'updatedAt' | 'price' | 'stopLoss' | 'takeProfit' | 'filledPrice' | 'filledVolume' | 'commission' | 'swap' | 'profit' | 'brokerOrderId' | 'expiresAt' | 'filledAt'> {}

export class OrderModel extends Model<OrderAttributes, OrderCreationAttributes> implements OrderAttributes {
  public id!: string
  public accountId!: string
  public symbol!: string
  public type!: 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT'
  public side!: 'BUY' | 'SELL'
  public volume!: number
  public price!: number | null
  public stopLoss!: number | null
  public takeProfit!: number | null
  public magicNumber!: number
  public comment!: string
  public status!: 'PENDING' | 'FILLED' | 'PARTIALLY_FILLED' | 'CANCELLED' | 'REJECTED' | 'EXPIRED'
  public filledPrice!: number | null
  public filledVolume!: number
  public commission!: number
  public swap!: number
  public profit!: number
  public brokerOrderId!: string | null
  public expiresAt!: Date | null
  public readonly createdAt!: Date
  public filledAt!: Date | null
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    OrderModel.init(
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
        type: {
          type: DataTypes.ENUM('MARKET', 'LIMIT', 'STOP', 'STOP_LIMIT'),
          allowNull: false,
        },
        side: {
          type: DataTypes.ENUM('BUY', 'SELL'),
          allowNull: false,
        },
        volume: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
        },
        price: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: true,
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
        magicNumber: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
          field: 'magic_number',
        },
        comment: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        status: {
          type: DataTypes.ENUM('PENDING', 'FILLED', 'PARTIALLY_FILLED', 'CANCELLED', 'REJECTED', 'EXPIRED'),
          allowNull: false,
          defaultValue: 'PENDING',
        },
        filledPrice: {
          type: DataTypes.DECIMAL(20, 10),
          allowNull: true,
          field: 'filled_price',
        },
        filledVolume: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
          defaultValue: 0,
          field: 'filled_volume',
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
        profit: {
          type: DataTypes.DECIMAL(20, 2),
          allowNull: false,
          defaultValue: 0,
        },
        brokerOrderId: {
          type: DataTypes.STRING(100),
          allowNull: true,
          field: 'broker_order_id',
        },
        expiresAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'expires_at',
        },
        filledAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'filled_at',
        },
      },
      {
        sequelize,
        tableName: 'orders',
        modelName: 'Order',
        indexes: [
          { fields: ['account_id', 'status'] },
          { fields: ['symbol'] },
          { fields: ['created_at'] },
        ],
      }
    )
    return OrderModel
  }
}