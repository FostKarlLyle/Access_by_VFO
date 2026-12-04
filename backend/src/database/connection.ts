import { Sequelize } from 'sequelize'
import { config } from '../config'
import { UserModel } from '../models/User'
import { EmployeeModel } from '../models/Employee'
import { DepartmentModel } from '../models/Department'
import { TaskModel } from '../models/Task'
import { ConversationModel } from '../models/Conversation'
import { MessageModel } from '../models/Message'
import { MeetingModel } from '../models/Meeting'
import { MarketDataModel } from '../models/MarketData'
import { TradingAccountModel } from '../models/TradingAccount'
import { OrderModel } from '../models/Order'
import { PositionModel } from '../models/Position'
import { TradeHistoryModel } from '../models/TradeHistory'
import { RiskSettingsModel } from '../models/RiskSettings'
import { TradingStrategyModel } from '../models/TradingStrategy'
import { AnalysisReportModel } from '../models/AnalysisReport'
import { NewsModel } from '../models/News'
import { ActivityLogModel } from '../models/ActivityLog'

export const sequelize = new Sequelize(
  config.database.name,
  config.database.user,
  config.database.password,
  {
    host: config.database.host,
    port: config.database.port,
    dialect: config.database.dialect,
    logging: config.database.logging,
    pool: config.database.pool,
    define: {
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  }
)

// Initialize models
UserModel.initModel(sequelize)
EmployeeModel.initModel(sequelize)
DepartmentModel.initModel(sequelize)
TaskModel.initModel(sequelize)
ConversationModel.initModel(sequelize)
MessageModel.initModel(sequelize)
MeetingModel.initModel(sequelize)
MarketDataModel.initModel(sequelize)
TradingAccountModel.initModel(sequelize)
OrderModel.initModel(sequelize)
PositionModel.initModel(sequelize)
TradeHistoryModel.initModel(sequelize)
RiskSettingsModel.initModel(sequelize)
TradingStrategyModel.initModel(sequelize)
AnalysisReportModel.initModel(sequelize)
NewsModel.initModel(sequelize)
ActivityLogModel.initModel(sequelize)

// Define associations
const models = {
  User: UserModel,
  Employee: EmployeeModel,
  Department: DepartmentModel,
  Task: TaskModel,
  Conversation: ConversationModel,
  Message: MessageModel,
  Meeting: MeetingModel,
  MarketData: MarketDataModel,
  TradingAccount: TradingAccountModel,
  Order: OrderModel,
  Position: PositionModel,
  TradeHistory: TradeHistoryModel,
  RiskSettings: RiskSettingsModel,
  TradingStrategy: TradingStrategyModel,
  AnalysisReport: AnalysisReportModel,
  News: NewsModel,
  ActivityLog: ActivityLogModel,
}

// User associations
models.User.hasMany(models.Employee, { foreignKey: 'user_id', as: 'employees' })
models.User.hasMany(models.Task, { foreignKey: 'assigned_by', as: 'assignedTasks' })
models.User.hasMany(models.Conversation, { foreignKey: 'user_id', as: 'conversations' })
models.User.hasMany(models.Meeting, { foreignKey: 'organizer_id', as: 'organizedMeetings' })
models.User.hasMany(models.TradingAccount, { foreignKey: 'user_id', as: 'accounts' })
models.User.hasMany(models.ActivityLog, { foreignKey: 'user_id', as: 'activityLogs' })

// Employee associations
models.Employee.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' })
models.Employee.belongsTo(models.Department, { foreignKey: 'department_id', as: 'department' })
models.Employee.hasMany(models.Task, { foreignKey: 'assigned_to', as: 'tasks' })
models.Employee.hasMany(models.Task, { foreignKey: 'assigned_by', as: 'createdTasks' })
models.Employee.hasMany(models.ActivityLog, { foreignKey: 'employee_id', as: 'activityLogs' })

// Department associations
models.Department.hasMany(models.Employee, { foreignKey: 'department_id', as: 'employees' })

// Task associations
models.Task.belongsTo(models.Employee, { foreignKey: 'assigned_to', as: 'assignee' })
models.Task.belongsTo(models.Employee, { foreignKey: 'assigned_by', as: 'creator' })
models.Task.belongsTo(models.Department, { foreignKey: 'department_id', as: 'department' })

// Conversation associations
models.Conversation.belongsToMany(models.Employee, { through: 'ConversationParticipants', as: 'participants' })
models.Conversation.hasMany(models.Message, { foreignKey: 'conversation_id', as: 'messages' })

// Message associations
models.Message.belongsTo(models.Conversation, { foreignKey: 'conversation_id', as: 'conversation' })
models.Message.belongsTo(models.Employee, { foreignKey: 'sender_id', as: 'sender' })

// Meeting associations
models.Meeting.belongsTo(models.Employee, { foreignKey: 'organizer_id', as: 'organizer' })
models.Meeting.belongsToMany(models.Employee, { through: 'MeetingParticipants', as: 'participants' })

// Trading associations
models.TradingAccount.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' })
models.TradingAccount.hasMany(models.Order, { foreignKey: 'account_id', as: 'orders' })
models.TradingAccount.hasMany(models.Position, { foreignKey: 'account_id', as: 'positions' })
models.TradingAccount.hasMany(models.TradeHistory, { foreignKey: 'account_id', as: 'history' })

models.Order.belongsTo(models.TradingAccount, { foreignKey: 'account_id', as: 'account' })
models.Position.belongsTo(models.TradingAccount, { foreignKey: 'account_id', as: 'account' })
models.TradeHistory.belongsTo(models.TradingAccount, { foreignKey: 'account_id', as: 'account' })

models.TradingStrategy.hasMany(models.TradeHistory, { foreignKey: 'strategy_id', as: 'trades' })
models.TradeHistory.belongsTo(models.TradingStrategy, { foreignKey: 'strategy_id', as: 'strategy' })

models.AnalysisReport.belongsTo(models.Employee, { foreignKey: 'created_by', as: 'author' })

// Sync all models
export async function syncDatabase(force = false) {
  await sequelize.sync({ force, alter: !force })
  console.log('Database synchronized')
}

export { models }