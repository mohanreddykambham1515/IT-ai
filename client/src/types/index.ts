export interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

export interface AgentProgress {
  agentId: string;
  progress: number;
  isCompleted: boolean;
}

export interface LiveActivity {
  projectId: string;
  agentId: string;
  message: string;
  timestamp: Date;
}

export interface PermissionRequest {
  permission: any;
  agent: any;
}

export interface ProjectData {
  project: any;
  agents: any[];
  tasks: any[];
  activities: any[];
  permissions: any[];
}
