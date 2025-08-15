import { 
  type Project, type InsertProject,
  type Agent, type InsertAgent,
  type Task, type InsertTask,
  type Activity, type InsertActivity,
  type Permission, type InsertPermission,
  type WorkLog, type InsertWorkLog
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Projects
  getProject(id: string): Promise<Project | undefined>;
  getAllProjects(): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined>;

  // Agents
  getAgent(id: string): Promise<Agent | undefined>;
  getAgentsByProject(projectId: string): Promise<Agent[]>;
  createAgent(agent: InsertAgent): Promise<Agent>;
  updateAgent(id: string, updates: Partial<Agent>): Promise<Agent | undefined>;

  // Tasks
  getTask(id: string): Promise<Task | undefined>;
  getTasksByProject(projectId: string): Promise<Task[]>;
  getTasksByAgent(agentId: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined>;

  // Activities
  getActivitiesByProject(projectId: string, limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;

  // Permissions
  getPermission(id: string): Promise<Permission | undefined>;
  getPermissionsByProject(projectId: string): Promise<Permission[]>;
  getPendingPermissions(): Promise<Permission[]>;
  createPermission(permission: InsertPermission): Promise<Permission>;
  updatePermission(id: string, updates: Partial<Permission>): Promise<Permission | undefined>;

  // Work Logs
  getWorkLogsByProject(projectId: string): Promise<WorkLog[]>;
  getWorkLogsByAgent(agentId: string): Promise<WorkLog[]>;
  createWorkLog(workLog: InsertWorkLog): Promise<WorkLog>;
}

export class MemStorage implements IStorage {
  private projects: Map<string, Project> = new Map();
  private agents: Map<string, Agent> = new Map();
  private tasks: Map<string, Task> = new Map();
  private activities: Map<string, Activity> = new Map();
  private permissions: Map<string, Permission> = new Map();
  private workLogs: Map<string, WorkLog> = new Map();

  // Projects
  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async getAllProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const now = new Date();
    const project: Project = {
      ...insertProject,
      id,
      status: insertProject.status || "active",
      autoCreateAgents: insertProject.autoCreateAgents ?? true,
      requireApproval: insertProject.requireApproval ?? false,
      createdAt: now,
      updatedAt: now,
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;
    
    const updatedProject: Project = {
      ...project,
      ...updates,
      updatedAt: new Date(),
    };
    this.projects.set(id, updatedProject);
    return updatedProject;
  }

  // Agents
  async getAgent(id: string): Promise<Agent | undefined> {
    return this.agents.get(id);
  }

  async getAgentsByProject(projectId: string): Promise<Agent[]> {
    return Array.from(this.agents.values()).filter(agent => agent.projectId === projectId);
  }

  async createAgent(insertAgent: InsertAgent): Promise<Agent> {
    const id = randomUUID();
    const now = new Date();
    const agent: Agent = {
      ...insertAgent,
      id,
      status: insertAgent.status || "active",
      progress: insertAgent.progress ?? 0,
      completedTasks: insertAgent.completedTasks ?? 0,
      totalTasks: insertAgent.totalTasks ?? 0,
      currentTask: insertAgent.currentTask || null,
      avatar: insertAgent.avatar || null,
      color: insertAgent.color || null,
      timeStarted: now,
      createdAt: now,
      updatedAt: now,
    };
    this.agents.set(id, agent);
    return agent;
  }

  async updateAgent(id: string, updates: Partial<Agent>): Promise<Agent | undefined> {
    const agent = this.agents.get(id);
    if (!agent) return undefined;
    
    const updatedAgent: Agent = {
      ...agent,
      ...updates,
      updatedAt: new Date(),
    };
    this.agents.set(id, updatedAgent);
    return updatedAgent;
  }

  // Tasks
  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async getTasksByProject(projectId: string): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(task => task.projectId === projectId);
  }

  async getTasksByAgent(agentId: string): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(task => task.agentId === agentId);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const now = new Date();
    const task: Task = {
      ...insertTask,
      id,
      status: insertTask.status || "pending",
      priority: insertTask.priority ?? 1,
      estimatedDuration: insertTask.estimatedDuration ?? null,
      actualDuration: insertTask.actualDuration ?? null,
      dependencies: insertTask.dependencies ?? [],
      requirements: insertTask.requirements ?? [],
      agentId: insertTask.agentId || null,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    
    const updatedTask: Task = {
      ...task,
      ...updates,
      updatedAt: new Date(),
      ...(updates.status === "completed" && !task.completedAt ? { completedAt: new Date() } : {}),
    };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  // Activities
  async getActivitiesByProject(projectId: string, limit: number = 50): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .filter(activity => activity.projectId === projectId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = {
      ...insertActivity,
      id,
      details: insertActivity.details ?? {},
      agentId: insertActivity.agentId || null,
      taskId: insertActivity.taskId || null,
      createdAt: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  // Permissions
  async getPermission(id: string): Promise<Permission | undefined> {
    return this.permissions.get(id);
  }

  async getPermissionsByProject(projectId: string): Promise<Permission[]> {
    return Array.from(this.permissions.values()).filter(permission => permission.projectId === projectId);
  }

  async getPendingPermissions(): Promise<Permission[]> {
    return Array.from(this.permissions.values()).filter(permission => permission.status === "pending");
  }

  async createPermission(insertPermission: InsertPermission): Promise<Permission> {
    const id = randomUUID();
    const now = new Date();
    const permission: Permission = {
      ...insertPermission,
      id,
      status: insertPermission.status || "pending",
      resources: insertPermission.resources ?? [],
      totalSize: insertPermission.totalSize ?? 0,
      createdAt: now,
      updatedAt: now,
      reviewedAt: null,
    };
    this.permissions.set(id, permission);
    return permission;
  }

  async updatePermission(id: string, updates: Partial<Permission>): Promise<Permission | undefined> {
    const permission = this.permissions.get(id);
    if (!permission) return undefined;
    
    const updatedPermission: Permission = {
      ...permission,
      ...updates,
      updatedAt: new Date(),
      ...(updates.status && updates.status !== "pending" ? { reviewedAt: new Date() } : {}),
    };
    this.permissions.set(id, updatedPermission);
    return updatedPermission;
  }

  // Work Logs
  async getWorkLogsByProject(projectId: string): Promise<WorkLog[]> {
    return Array.from(this.workLogs.values())
      .filter(log => log.projectId === projectId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getWorkLogsByAgent(agentId: string): Promise<WorkLog[]> {
    return Array.from(this.workLogs.values())
      .filter(log => log.agentId === agentId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createWorkLog(insertWorkLog: InsertWorkLog): Promise<WorkLog> {
    const id = randomUUID();
    const workLog: WorkLog = {
      ...insertWorkLog,
      id,
      duration: insertWorkLog.duration ?? null,
      result: insertWorkLog.result ?? null,
      taskId: insertWorkLog.taskId || null,
      createdAt: new Date(),
    };
    this.workLogs.set(id, workLog);
    return workLog;
  }
}

export const storage = new MemStorage();
