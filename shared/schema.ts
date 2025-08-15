import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("active"), // active, completed, paused
  autoCreateAgents: boolean("auto_create_agents").default(true),
  requireApproval: boolean("require_approval").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const agents = pgTable("agents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("active"), // active, working, waiting, requesting_permission, completed
  currentTask: text("current_task"),
  progress: integer("progress").default(0), // 0-100
  completedTasks: integer("completed_tasks").default(0),
  totalTasks: integer("total_tasks").default(0),
  timeStarted: timestamp("time_started").defaultNow(),
  avatar: text("avatar"), // icon class name
  color: text("color"), // color scheme
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  agentId: varchar("agent_id").references(() => agents.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // frontend, backend, design, security, testing
  status: text("status").notNull().default("pending"), // pending, in_progress, completed, blocked
  priority: integer("priority").default(1), // 1-5
  estimatedDuration: integer("estimated_duration"), // in minutes
  actualDuration: integer("actual_duration"), // in minutes
  dependencies: jsonb("dependencies").default([]), // array of task IDs
  requirements: jsonb("requirements").default([]), // array of requirement objects
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  agentId: varchar("agent_id").references(() => agents.id),
  taskId: varchar("task_id").references(() => tasks.id),
  type: text("type").notNull(), // task_started, task_completed, permission_requested, agent_created, etc.
  message: text("message").notNull(),
  details: jsonb("details").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

export const permissions = pgTable("permissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  agentId: varchar("agent_id").references(() => agents.id).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, denied
  requestType: text("request_type").notNull(), // download, api_access, resource_access
  resources: jsonb("resources").default([]), // array of resource objects with name, size, url
  totalSize: integer("total_size").default(0), // in bytes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

export const workLogs = pgTable("work_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => projects.id).notNull(),
  agentId: varchar("agent_id").references(() => agents.id).notNull(),
  taskId: varchar("task_id").references(() => tasks.id),
  step: text("step").notNull(),
  explanation: text("explanation").notNull(),
  result: text("result"),
  duration: integer("duration"), // in seconds
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAgentSchema = createInsertSchema(agents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  timeStarted: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

export const insertPermissionSchema = createInsertSchema(permissions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  reviewedAt: true,
});

export const insertWorkLogSchema = createInsertSchema(workLogs).omit({
  id: true,
  createdAt: true,
});

// Types
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type Agent = typeof agents.$inferSelect;
export type InsertAgent = z.infer<typeof insertAgentSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;

export type Permission = typeof permissions.$inferSelect;
export type InsertPermission = z.infer<typeof insertPermissionSchema>;

export type WorkLog = typeof workLogs.$inferSelect;
export type InsertWorkLog = z.infer<typeof insertWorkLogSchema>;

// Additional schemas for API requests
export const processProjectSchema = z.object({
  description: z.string().min(10, "Project description must be at least 10 characters"),
  autoCreateAgents: z.boolean().default(true),
  requireApproval: z.boolean().default(false),
});

export const reviewPermissionSchema = z.object({
  action: z.enum(["approve", "deny"]),
  reason: z.string().optional(),
});

export type ProcessProjectRequest = z.infer<typeof processProjectSchema>;
export type ReviewPermissionRequest = z.infer<typeof reviewPermissionSchema>;
