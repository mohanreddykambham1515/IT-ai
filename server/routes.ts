import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { 
  processProjectSchema, 
  reviewPermissionSchema,
  insertActivitySchema,
  insertWorkLogSchema,
  type ProcessProjectRequest,
  type ReviewPermissionRequest
} from "@shared/schema";
import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "your-openai-key-here"
});

// WebSocket clients for real-time updates
const wsClients = new Set<WebSocket>();

function broadcastToClients(data: any) {
  const message = JSON.stringify(data);
  wsClients.forEach(ws => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all projects
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  // Get project details with related data
  app.get("/api/projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const project = await storage.getProject(id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      const agents = await storage.getAgentsByProject(id);
      const tasks = await storage.getTasksByProject(id);
      const activities = await storage.getActivitiesByProject(id, 20);
      const permissions = await storage.getPermissionsByProject(id);

      res.json({
        project,
        agents,
        tasks,
        activities,
        permissions,
      });
    } catch (error) {
      console.error("Error fetching project details:", error);
      res.status(500).json({ message: "Failed to fetch project details" });
    }
  });

  // Process new project with AI
  app.post("/api/projects/process", async (req, res) => {
    try {
      const data = processProjectSchema.parse(req.body);
      
      // Create project
      const project = await storage.createProject({
        title: "New AI Project",
        description: data.description,
        autoCreateAgents: data.autoCreateAgents,
        requireApproval: data.requireApproval,
        status: "active",
      });

      // Use AI to break down project into tasks and create agents
      const aiResponse = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are an AI project manager that breaks down software projects into tasks and creates appropriate AI agents. 
            Analyze the project description and create a comprehensive plan with agents and tasks.
            Respond with JSON in this format:
            {
              "projectTitle": "Generated title",
              "agents": [
                {
                  "name": "Agent Name",
                  "role": "Brief role description",
                  "description": "Detailed description of what this agent does",
                  "avatar": "fas fa-icon-name",
                  "color": "color-name"
                }
              ],
              "tasks": [
                {
                  "title": "Task title",
                  "description": "Detailed task description",
                  "category": "frontend|backend|design|security|testing",
                  "priority": 1-5,
                  "estimatedDuration": minutes,
                  "dependencies": [],
                  "requirements": []
                }
              ]
            }`
          },
          {
            role: "user",
            content: `Break down this project: ${data.description}`
          }
        ],
        response_format: { type: "json_object" },
      });

      const aiPlan = JSON.parse(aiResponse.choices[0].message.content || "{}");

      // Update project title
      await storage.updateProject(project.id, {
        title: aiPlan.projectTitle || project.title
      });

      // Create agents
      const createdAgents = [];
      if (data.autoCreateAgents && aiPlan.agents) {
        for (const agentData of aiPlan.agents) {
          const agent = await storage.createAgent({
            projectId: project.id,
            name: agentData.name,
            role: agentData.role,
            description: agentData.description,
            status: "active",
            avatar: agentData.avatar || "fas fa-robot",
            color: agentData.color || "blue",
            progress: 0,
            completedTasks: 0,
            totalTasks: 0,
          });
          createdAgents.push(agent);

          // Log agent creation activity
          await storage.createActivity({
            projectId: project.id,
            agentId: agent.id,
            type: "agent_created",
            message: `${agent.name} has been created and is ready to work`,
            details: { agentRole: agent.role },
          });
        }
      }

      // Create tasks
      const createdTasks = [];
      if (aiPlan.tasks) {
        for (const taskData of aiPlan.tasks) {
          const task = await storage.createTask({
            projectId: project.id,
            agentId: null, // Will be assigned later
            title: taskData.title,
            description: taskData.description,
            category: taskData.category,
            priority: taskData.priority || 1,
            estimatedDuration: taskData.estimatedDuration || 60,
            dependencies: taskData.dependencies || [],
            requirements: taskData.requirements || [],
            status: "pending",
          });
          createdTasks.push(task);
        }
      }

      // Assign tasks to agents and start working
      if (createdAgents.length > 0 && createdTasks.length > 0) {
        let agentIndex = 0;
        for (const task of createdTasks) {
          const agent = createdAgents[agentIndex % createdAgents.length];
          await storage.updateTask(task.id, {
            agentId: agent.id,
            status: "in_progress",
          });

          await storage.updateAgent(agent.id, {
            currentTask: task.title,
            totalTasks: (agent.totalTasks || 0) + 1,
            status: "working",
          });

          // Log task start activity
          await storage.createActivity({
            projectId: project.id,
            agentId: agent.id,
            taskId: task.id,
            type: "task_started",
            message: `${agent.name} started working on: ${task.title}`,
            details: { taskCategory: task.category },
          });

          agentIndex++;
        }
      }

      // Broadcast update to all connected clients
      broadcastToClients({
        type: "project_created",
        projectId: project.id,
        agents: createdAgents,
        tasks: createdTasks,
      });

      res.json({
        project,
        agents: createdAgents,
        tasks: createdTasks,
        message: "Project processed successfully",
      });

    } catch (error) {
      console.error("Error processing project:", error);
      res.status(500).json({ message: "Failed to process project" });
    }
  });

  // Get pending permissions
  app.get("/api/permissions/pending", async (req, res) => {
    try {
      const permissions = await storage.getPendingPermissions();
      res.json(permissions);
    } catch (error) {
      console.error("Error fetching pending permissions:", error);
      res.status(500).json({ message: "Failed to fetch pending permissions" });
    }
  });

  // Review permission request
  app.post("/api/permissions/:id/review", async (req, res) => {
    try {
      const { id } = req.params;
      const data = reviewPermissionSchema.parse(req.body);

      const permission = await storage.getPermission(id);
      if (!permission) {
        return res.status(404).json({ message: "Permission request not found" });
      }

      const updatedPermission = await storage.updatePermission(id, {
        status: data.action === "approve" ? "approved" : "denied",
      });

      // Update agent status based on approval
      const agent = await storage.getAgent(permission.agentId);
      if (agent) {
        if (data.action === "approve") {
          await storage.updateAgent(agent.id, {
            status: "working",
          });

          // Log approval activity
          await storage.createActivity({
            projectId: permission.projectId,
            agentId: permission.agentId,
            type: "permission_approved",
            message: `Permission approved for ${agent.name}: ${permission.title}`,
            details: { permissionType: permission.requestType },
          });

          // Create work log for the approval
          await storage.createWorkLog({
            projectId: permission.projectId,
            agentId: permission.agentId,
            step: "Permission Granted",
            explanation: `Received approval to ${permission.title}. ${agent.name} can now proceed with the requested resources.`,
            result: `Access granted to ${Array.isArray(permission.resources) ? permission.resources.length : 0} resources`,
            duration: 0,
          });

        } else {
          await storage.updateAgent(agent.id, {
            status: "waiting",
          });

          // Log denial activity
          await storage.createActivity({
            projectId: permission.projectId,
            agentId: permission.agentId,
            type: "permission_denied",
            message: `Permission denied for ${agent.name}: ${permission.title}`,
            details: { permissionType: permission.requestType, reason: data.reason },
          });
        }
      }

      // Broadcast update to all connected clients
      broadcastToClients({
        type: "permission_reviewed",
        permission: updatedPermission,
        action: data.action,
      });

      res.json(updatedPermission);

    } catch (error) {
      console.error("Error reviewing permission:", error);
      res.status(500).json({ message: "Failed to review permission" });
    }
  });

  // Get activities for a project
  app.get("/api/projects/:id/activities", async (req, res) => {
    try {
      const { id } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const activities = await storage.getActivitiesByProject(id, limit);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Get work logs for a project
  app.get("/api/projects/:id/work-logs", async (req, res) => {
    try {
      const { id } = req.params;
      const workLogs = await storage.getWorkLogsByProject(id);
      res.json(workLogs);
    } catch (error) {
      console.error("Error fetching work logs:", error);
      res.status(500).json({ message: "Failed to fetch work logs" });
    }
  });

  // Simulate agent work progress (for demo purposes)
  app.post("/api/agents/:id/simulate-work", async (req, res) => {
    try {
      const { id } = req.params;
      const agent = await storage.getAgent(id);
      if (!agent) {
        return res.status(404).json({ message: "Agent not found" });
      }

      // Simulate work progress
      const newProgress = Math.min(100, (agent.progress || 0) + Math.floor(Math.random() * 20) + 5);
      const isCompleted = newProgress >= 100;

      await storage.updateAgent(id, {
        progress: newProgress,
        ...(isCompleted ? { 
          status: "completed",
          completedTasks: (agent.completedTasks || 0) + 1 
        } : {}),
      });

      // Sometimes request permissions
      if (Math.random() < 0.3 && !isCompleted) {
        const permission = await storage.createPermission({
          projectId: agent.projectId,
          agentId: agent.id,
          title: "Download Development Resources",
          description: `${agent.name} needs to download additional resources to complete the current task`,
          reason: "Required for implementing advanced functionality and ensuring code quality",
          requestType: "download",
          resources: [
            { name: "Development Library", size: "5.2MB", type: "library" },
            { name: "Configuration Files", size: "1.1MB", type: "config" },
          ],
          totalSize: 6553600, // ~6.5MB in bytes
        });

        await storage.updateAgent(id, {
          status: "requesting_permission",
        });

        await storage.createActivity({
          projectId: agent.projectId,
          agentId: agent.id,
          type: "permission_requested",
          message: `${agent.name} is requesting permission to download development resources`,
          details: { permissionId: permission.id },
        });

        broadcastToClients({
          type: "permission_requested",
          permission,
          agent,
        });
      }

      // Log work step
      if (!isCompleted) {
        await storage.createWorkLog({
          projectId: agent.projectId,
          agentId: agent.id,
          step: `Progress Update - ${newProgress}%`,
          explanation: `${agent.name} continued working on ${agent.currentTask}. Implemented additional features and refined existing code structure.`,
          result: `Task is ${newProgress}% complete`,
          duration: Math.floor(Math.random() * 300) + 60, // 1-5 minutes
        });
      }

      broadcastToClients({
        type: "agent_progress",
        agentId: id,
        progress: newProgress,
        isCompleted,
      });

      res.json({ success: true, progress: newProgress, isCompleted });

    } catch (error) {
      console.error("Error simulating agent work:", error);
      res.status(500).json({ message: "Failed to simulate agent work" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('Client connected to WebSocket');
    wsClients.add(ws);

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
      wsClients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      wsClients.delete(ws);
    });

    // Send welcome message
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'Connected to AI Agent Platform'
    }));
  });

  // Simulate ongoing agent activities
  setInterval(async () => {
    try {
      const projects = await storage.getAllProjects();
      for (const project of projects) {
        if (project.status === "active") {
          const agents = await storage.getAgentsByProject(project.id);
          const workingAgents = agents.filter(agent => agent.status === "working");

          for (const agent of workingAgents) {
            // Randomly create activity updates
            if (Math.random() < 0.4) {
              const activities = [
                "Analyzing code structure and identifying optimization opportunities",
                "Implementing new features according to specifications",
                "Running automated tests and validating functionality",
                "Updating documentation and code comments",
                "Refactoring code for better maintainability",
                "Integrating with external APIs and services",
                "Optimizing performance and reducing load times",
                "Conducting security analysis and implementing safeguards",
              ];

              const randomActivity = activities[Math.floor(Math.random() * activities.length)];

              await storage.createActivity({
                projectId: project.id,
                agentId: agent.id,
                type: "work_update",
                message: `${agent.name} is ${randomActivity.toLowerCase()}`,
                details: { currentTask: agent.currentTask },
              });

              broadcastToClients({
                type: "live_activity",
                projectId: project.id,
                agentId: agent.id,
                message: `${agent.name} is ${randomActivity.toLowerCase()}`,
                timestamp: new Date(),
              });
            }
          }
        }
      }
    } catch (error) {
      console.error("Error in activity simulation:", error);
    }
  }, 8000); // Every 8 seconds

  return httpServer;
}
