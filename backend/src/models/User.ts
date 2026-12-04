import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface UserAttributes {
  id: string
  email: string
  passwordHash: string
  name: string
  role: 'OWNER' | 'ADMIN' | 'MANAGER' | 'VIEWER'
  avatar: string
  preferences: object
  lastLogin: Date | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'createdAt' | 'updatedAt' | 'lastLogin' | 'avatar' | 'preferences' | 'isActive'> {}

export class UserModel extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string
  public email!: string
  public passwordHash!: string
  public name!: string
  public role!: 'OWNER' | 'ADMIN' | 'MANAGER' | 'VIEWER'
  public avatar!: string
  public preferences!: object
  public lastLogin!: Date | null
  public isActive!: boolean
  public readonly createdAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    UserModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        email: {
          type: DataTypes.STRING(255),
          allowNull: false,
          unique: true,
          validate: { isEmail: true },
        },
        passwordHash: {
          type: DataTypes.STRING(255),
          allowNull: false,
          field: 'password_hash',
        },
        name: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        role: {
          type: DataTypes.ENUM('OWNER', 'ADMIN', 'MANAGER', 'VIEWER'),
          allowNull: false,
          defaultValue: 'VIEWER',
        },
        avatar: {
          type: DataTypes.STRING(500),
          allowNull: true,
          defaultValue: '',
        },
        preferences: {
          type: DataTypes.JSONB,
          allowNull: false,
          defaultValue: {},
        },
        lastLogin: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'last_login',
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
        tableName: 'users',
        modelName: 'User',
      }
    )
    return UserModel
  }
}