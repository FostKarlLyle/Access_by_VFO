import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface TradingAccountAttributes {
  id: string
  userId: string
  name: string
  type: 'STANDARD' | 'ECN' | 'PRO' | 'CENT'
  broker: string
  login: number
  server: string
  password: string | null
  balance: number
  equity: number
  margin: number
  freeMargin: number
  marginLevel: number
  leverage: number
  currency: string
  isDemo: boolean
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

interface TradingAccountCreationAttributes extends Optional<TradingAccountAttributes, 'id' | 'createdAt' | 'updatedAt' | 'password' | 'balance' | 'equity' | 'margin' | 'freeMargin' | 'marginLevel' | 'isActive'> {}

export class TradingAccountModel extends Model<TradingAccountAttributes, TradingAccountCreationAttributes> implements TradingAccountAttributes {
  public id!: string
  public userId!: string
  public name!: string
  public type!: 'STANDARD' | 'ECN' | 'PRO' | 'CENT'
  public broker!: string
  public login!: number
  public server!: string
  public password!: string | null
  public balance!: number
  public equity!: number
  public margin!: number
  public freeMargin!: number
  public marginLevel!: number
  public leverage!: number
  public currency!: string
  public isDemo!: boolean
  public isActive!: boolean
  public readonly createdAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    TradingAccountModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        userId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'user_id',
        },
        name: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        type: {
          type: DataTypes.ENUM('STANDARD', 'ECN', 'PRO', 'CENT'),
          allowNull: false,
          defaultValue: 'STANDARD',
        },
        broker: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        login: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        server: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        password: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        balance: {
          type: DataTypes.DECIMAL(20, 2),
          allowNull: false,
          defaultValue: 0,
        },
        equity: {
          type: DataTypes.DECIMAL(20, 2),
          allowNull: false,
          defaultValue: 0,
        },
        margin: {
          type: DataTypes.DECIMAL(20, 2),
          allowNull: false,
          defaultValue: 0,
        },
        freeMargin: {
          type: DataTypes.DECIMAL(20, 2),
          allowNull: false,
          defaultValue: 0,
          field: 'free_margin',
        },
        marginLevel: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
          defaultValue: 0,
          field: 'margin_level',
        },
        leverage: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 100,
        },
        currency: {
          type: DataTypes.STRING(3),
          allowNull: false,
          defaultValue: 'USD',
        },
        isDemo: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'is_demo',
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
        tableName: 'trading_accounts',
        modelName: 'TradingAccount',
      }
    )
    return TradingAccountModel
  }
}