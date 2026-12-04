import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Employee, EmployeeRole, EmployeeStatus, Task, AnimationState, Department, RoomType } from '@types'
import { EMPLOYEE_ROLES, DEPARTMENTS, ROOMS, ANIMATION_STATES } from '@constants'
import { v4 as uuidv4 } from 'uuid'

interface EmployeeState {
  employees: Employee[]
  selectedEmployee: Employee | null
  tasks: Task[]
  activeTaskId: string | null
  
  initializeEmployees: () => void
  getEmployee: (id: string) => Employee | undefined
  getEmployeesByRoom: (roomId: string) => Employee[]
  getEmployeesByDepartment: (department: Department) => Employee[]
  getEmployeesByRole: (role: EmployeeRole) => Employee[]
  getEmployeesByStatus: (status: EmployeeStatus) => Employee[]
  updateEmployeeStatus: (id: string, status: EmployeeStatus) => void
  updateEmployeePosition: (id: string, position: [number, number, number], rotation?: [number, number, number]) => void
  updateEmployeeAnimation: (id: string, animation: AnimationState) => void
  assignTask: (task: Omit<Task, 'id' | 'createdAt'>) => string
  updateTaskStatus: (taskId: string, status: Task['status'], result?: Task['result']) => void
  getTask: (taskId: string) => Task | undefined
  getTasksByEmployee: (employeeId: string) => Task[]
  getPendingTasks: () => Task[]
  selectEmployee: (employee: Employee | null) => void
  startEmployeeActivity: (employeeId: string, activity: string) => void
  completeEmployeeActivity: (employeeId: string, result: Task['result']) => void
  moveEmployeeToRoom: (employeeId: string, roomId: string) => void
}

const generateInitialEmployees = (): Employee[] => {
  const employees: Employee[] = []
  
  const ceoRoom = ROOMS.find(r => r.type === 'CEO_OFFICE')
  const tradingFloor = ROOMS.find(r => r.type === 'TRADING_FLOOR')
  const marketRoom = ROOMS.find(r => r.type === 'MARKET_ANALYSIS_ROOM')
  const techRoom = ROOMS.find(r => r.type === 'TECHNICAL_ANALYSIS_ROOM')
  const fundamentalRoom = ROOMS.find(r => r.type === 'FUNDAMENTAL_ANALYSIS_ROOM')
  const riskRoom = ROOMS.find(r => r.type === 'RISK_MANAGEMENT_ROOM')
  const rdRoom = ROOMS.find(r => r.type === 'RESEARCH_DEVELOPMENT_ROOM')
  const newsRoom = ROOMS.find(r => r.type === 'NEWS_MONITORING_ROOM')

  const employeeConfigs = [
    { id: 'ceo-001', role: 'CEO' as EmployeeRole, room: ceoRoom?.id || 'ceo-office', name: 'Alexander Sterling', position: [25, 0.5, 22] as [number, number, number] },
    { id: 'market-analyst-001', role: 'MARKET_ANALYST' as EmployeeRole, room: marketRoom?.id || 'market-analysis-room', name: 'Sarah Chen', position: [-8, 0.5, -25] as [number, number, number] },
    { id: 'market-analyst-002', role: 'MARKET_ANALYST' as EmployeeRole, room: marketRoom?.id || 'market-analysis-room', name: 'Marcus Johnson', position: [8, 0.5, -25] as [number, number, number] },
    { id: 'technical-analyst-001', role: 'TECHNICAL_ANALYST' as EmployeeRole, room: techRoom?.id || 'technical-analysis-room', name: 'Elena Rodriguez', position: [20, 0.5, -30] as [number, number, number] },
    { id: 'technical-analyst-002', role: 'TECHNICAL_ANALYST' as EmployeeRole, room: techRoom?.id || 'technical-analysis-room', name: 'David Park', position: [30, 0.5, -20] as [number, number, number] },
    { id: 'fundamental-analyst-001', role: 'FUNDAMENTAL_ANALYST' as EmployeeRole, room: fundamentalRoom?.id || 'fundamental-analysis-room', name: 'Dr. James Wilson', position: [-25, 0.5, -25] as [number, number, number] },
    { id: 'news-researcher-001', role: 'NEWS_RESEARCHER' as EmployeeRole, room: newsRoom?.id || 'news-monitoring-room', name: 'Lisa Thompson', position: [-8, 0.5, 25] as [number, number, number] },
    { id: 'news-researcher-002', role: 'NEWS_RESEARCHER' as EmployeeRole, room: newsRoom?.id || 'news-monitoring-room', name: 'Kevin O\'Connor', position: [8, 0.5, 25] as [number, number, number] },
    { id: 'risk-manager-001', role: 'RISK_MANAGER' as EmployeeRole, room: riskRoom?.id || 'risk-management-room', name: 'Patricia Davis', position: [-25, 0.5, 25] as [number, number, number] },
    { id: 'trader-001', role: 'TRADER' as EmployeeRole, room: tradingFloor?.id || 'trading-floor', name: 'Michael Chang', position: [-25, 0.5, -8] as [number, number, number] },
    { id: 'trader-002', role: 'TRADER' as EmployeeRole, room: tradingFloor?.id || 'trading-floor', name: 'Amanda Foster', position: [-25, 0.5, 8] as [number, number, number] },
    { id: 'data-scientist-001', role: 'DATA_SCIENTIST' as EmployeeRole, room: rdRoom?.id || 'research-development-room', name: 'Dr. Rajesh Kumar', position: [20, 0.5, 30] as [number, number, number] },
    { id: 'data-scientist-002', role: 'DATA_SCIENTIST' as EmployeeRole, room: rdRoom?.id || 'research-development-room', name: 'Dr. Yuki Tanaka', position: [30, 0.5, 20] as [number, number, number] },
  ]

  for (const config of employeeConfigs) {
    const roleInfo = EMPLOYEE_ROLES[config.role]
    const room = ROOMS.find(r => r.id === config.room)
    
    employees.push({
      id: config.id,
      name: config.name,
      avatar: `/avatars/${config.id}.png`,
      role: config.role,
      department: roleInfo.department,
      roomId: config.room,
      description: roleInfo.description,
      skills: roleInfo.skills,
      status: 'IDLE',
      taskHistory: [],
      performance: {
        tasksCompleted: 0,
        accuracyRate: 0,
        avgCompletionTime: 0,
        lastActive: new Date(),
      },
      position: config.position,
      rotation: room?.rotation || [0, 0, 0],
      animationState: 'IDLE',
    })
  }

  return employees
}

export const useEmployeeStore = create<EmployeeState>()(
  persist(
    (set, get) => ({
      employees: [],
      selectedEmployee: null,
      tasks: [],
      activeTaskId: null,

      initializeEmployees: () => {
        if (get().employees.length === 0) {
          set({ employees: generateInitialEmployees() })
        }
      },

      getEmployee: (id) => get().employees.find(e => e.id === id),

      getEmployeesByRoom: (roomId) => get().employees.filter(e => e.roomId === roomId),

      getEmployeesByDepartment: (department) => get().employees.filter(e => e.department === department),

      getEmployeesByRole: (role) => get().employees.filter(e => e.role === role),

      getEmployeesByStatus: (status) => get().employees.filter(e => e.status === status),

      updateEmployeeStatus: (id, status) => set((state) => ({
        employees: state.employees.map(e => 
          e.id === id ? { ...e, status, lastActive: new Date() } : e
        ),
        selectedEmployee: state.selectedEmployee?.id === id 
          ? { ...state.selectedEmployee, status } 
          : state.selectedEmployee,
      })),

      updateEmployeePosition: (id, position, rotation) => set((state) => ({
        employees: state.employees.map(e => 
          e.id === id ? { ...e, position, rotation: rotation || e.rotation } : e
        ),
      })),

      updateEmployeeAnimation: (id, animation) => set((state) => ({
        employees: state.employees.map(e => 
          e.id === id ? { ...e, animationState: animation } : e
        ),
      })),

      assignTask: (taskData) => {
        const taskId = uuidv4()
        const task: Task = {
          ...taskData,
          id: taskId,
          createdAt: new Date(),
          status: 'PENDING',
        }
        set((state) => ({
          tasks: [...state.tasks, task],
          activeTaskId: taskId,
        }))
        return taskId
      },

      updateTaskStatus: (taskId, status, result) => set((state) => {
        const task = state.tasks.find(t => t.id === taskId)
        if (!task) return state
        
        const updatedTask: Task = {
          ...task,
          status,
          startedAt: status === 'IN_PROGRESS' && !task.startedAt ? new Date() : task.startedAt,
          completedAt: ['COMPLETED', 'FAILED', 'CANCELLED'].includes(status) ? new Date() : task.completedAt,
          result,
        }

        const updatedTasks = state.tasks.map(t => t.id === taskId ? updatedTask : t)
        
        let updatedEmployees = state.employees
        if (status === 'IN_PROGRESS') {
          updatedEmployees = state.employees.map(e => 
            e.id === task.assignedTo 
              ? { ...e, status: 'WORKING' as EmployeeStatus, currentTask: updatedTask } 
              : e
          )
        } else if (['COMPLETED', 'FAILED', 'CANCELLED'].includes(status)) {
          updatedEmployees = state.employees.map(e => 
            e.id === task.assignedTo 
              ? { 
                  ...e, 
                  status: 'IDLE' as EmployeeStatus, 
                  currentTask: undefined,
                  taskHistory: [...e.taskHistory, updatedTask].slice(-50),
                  performance: {
                    ...e.performance,
                    tasksCompleted: e.performance.tasksCompleted + (status === 'COMPLETED' ? 1 : 0),
                    lastActive: new Date(),
                  },
                } 
              : e
          )
        }

        return {
          tasks: updatedTasks,
          employees: updatedEmployees,
          activeTaskId: state.activeTaskId === taskId && ['COMPLETED', 'FAILED', 'CANCELLED'].includes(status) 
            ? null 
            : state.activeTaskId,
        }
      }),

      getTask: (taskId) => get().tasks.find(t => t.id === taskId),

      getTasksByEmployee: (employeeId) => get().tasks.filter(t => t.assignedTo === employeeId),

      getPendingTasks: () => get().tasks.filter(t => t.status === 'PENDING'),

      selectEmployee: (employee) => set({ selectedEmployee: employee }),

      startEmployeeActivity: (employeeId, activity) => set((state) => ({
        employees: state.employees.map(e => 
          e.id === employeeId 
            ? { ...e, status: 'WORKING' as EmployeeStatus, animationState: 'WORKING' as AnimationState } 
            : e
        ),
      })),

      completeEmployeeActivity: (employeeId, result) => set((state) => ({
        employees: state.employees.map(e => 
          e.id === employeeId 
            ? { ...e, status: 'IDLE' as EmployeeStatus, animationState: 'IDLE' as AnimationState } 
            : e
        ),
      })),

      moveEmployeeToRoom: (employeeId, roomId) => {
        const room = ROOMS.find(r => r.id === roomId)
        if (!room) return
        
        set((state) => ({
          employees: state.employees.map(e => 
            e.id === employeeId 
              ? { ...e, roomId, position: room.cameraPosition, rotation: room.rotation } 
              : e
          ),
        }))
      },
    }),
    {
      name: 'vfo-employee-store',
      partialize: (state) => ({
        employees: state.employees.map(e => ({
          id: e.id,
          name: e.name,
          role: e.role,
          department: e.department,
          roomId: e.roomId,
          status: e.status,
          position: e.position,
          rotation: e.rotation,
          performance: e.performance,
        })),
      }),
    }
  )
)

export const useEmployees = () => useEmployeeStore((state) => state.employees)
export const useSelectedEmployee = () => useEmployeeStore((state) => state.selectedEmployee)
export const useTasks = () => useEmployeeStore((state) => state.tasks)
export const useActiveTask = () => useEmployeeStore((state) => state.activeTaskId)