import { Model, DataTypes, Optional } from 'sequelize'
import { sequelize } from '../database/connection'

interface NewsAttributes {
  id: string
  title: string
  source: string
  url: string
  publishedAt: Date
  currencies: string[]
  impact: 'LOW' | 'MEDIUM' | 'HIGH'
  sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'
  summary: string
  createdAt: Date
}

interface NewsCreationAttributes extends Optional<NewsAttributes, 'id' | 'createdAt' | 'currencies'> {}

export class NewsModel extends Model<NewsAttributes, NewsCreationAttributes> implements NewsAttributes {
  public id!: string
  public title!: string
  public source!: string
  public url!: string
  public publishedAt!: Date
  public currencies!: string[]
  public impact!: 'LOW' | 'MEDIUM' | 'HIGH'
  public sentiment!: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'
  public summary!: string
  public readonly createdAt!: Date

  static initModel(sequelize: any) {
    NewsModel.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        title: {
          type: DataTypes.STRING(500),
          allowNull: false,
        },
        source: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        url: {
          type: DataTypes.STRING(1000),
          allowNull: false,
        },
        publishedAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'published_at',
        },
        currencies: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: false,
          defaultValue: [],
        },
        impact: {
          type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH'),
          allowNull: false,
        },
        sentiment: {
          type: DataTypes.ENUM('POSITIVE', 'NEGATIVE', 'NEUTRAL'),
          allowNull: false,
          defaultValue: 'NEUTRAL',
        },
        summary: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
      },
      {
        sequelize,
        tableName: 'news',
        modelName: 'News',
        indexes: [
          { fields: ['published_at'] },
          { fields: ['currencies'] },
          { fields: ['impact'] },
        ],
      }
    )
    return NewsModel
  }
}