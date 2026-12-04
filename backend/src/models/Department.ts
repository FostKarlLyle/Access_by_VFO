import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface DepartmentAttributes {
  id: string
  name: string
  code: string
  description: string
  color: string
  headId: string | null
  parentId: string | null
  createdAt: Date
  updatedAt: Date
}

interface DepartmentCreationAttributes extends Optional<DepartmentAttributes, 'id' | 'createdAt' | 'updatedAt' | 'headId' | 'parentId' | 'color'> {}

export class DepartmentModel extends Model<DepartmentAttributes, DepartmentCreationAttributes> implements DepartmentAttributes {
  public id!: string
  public name!: string
  public code!: string
  public description!: string
  public color!: string
  public headId!: string | null
  public parentId!: string | null
  public readonly createdAt!: Date
  public readonly updatedAt!: Date

  static initModel(sequelize: any) {
    DepartmentModel.init(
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
        code: {
          type: DataTypes.STRING(20),
          allowNull: false,
          unique: true,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        color: {
          type: DataTypes.STRING(7),
          allowNull: false,
          defaultValue: '#00D4FF',
        },
        headId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: 'head_id',
        },
        parentId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: 'parent_id',
        },
      },
      {
        sequelize,
        tableName: 'departments',
        modelName: 'Department',
      }
    )
    return DepartmentModel
  }
}