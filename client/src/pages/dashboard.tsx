import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { apiRequest } from '@/lib/queryClient';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useToast } from '@/hooks/use-toast';
import ProjectInput from '@/components/ProjectInput';
import AgentCard from '@/components/AgentCard';
import ActivityFeed from '@/components/ActivityFeed';
import PermissionModal from '@/components/PermissionModal';
import TaskBreakdown from '@/components/TaskBreakdown';
import WorkLogsPanel from '@/components/WorkLogsPanel';
import { Bell, Users, Activity, Clock } from 'lucide-react';
import type { Project, Agent, Task, Activity as ActivityType, Permission } from '@shared/schema';

export default function Dashboard() {
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [liveActivities, setLiveActivities] = useState<any[]>([]);
  const [selectedPermission, setSelectedPermission] = useState<any>(null);
  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch projects
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['/api/projects'],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Fetch project details if one is selected
  const { data: projectData } = useQuery<{
    project: Project;
    agents: Agent[];
    tasks: Task[];
    activities: ActivityType[];
    permissions: Permission[];
    workLogs?: any[];
  }>({
    queryKey: ['/api/projects', selectedProject],
    enabled: !!selectedProject,
    refetchInterval: 10000, // Refetch every 10 seconds
  });

  // Fetch pending permissions
  const { data: pendingPermissions = [] } = useQuery<Permission[]>({
    queryKey: ['/api/permissions/pending'],
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  // Auto-select the first project if none is selected
  useEffect(() => {
    if (!selectedProject && projects.length > 0) {
      setSelectedProject(projects[0].id);
    }
  }, [projects, selectedProject]);

  // WebSocket for real-time updates
  const { isConnected } = useWebSocket((message) => {
    switch (message.type) {
      case 'live_activity':
        if (message.projectId === selectedProject) {
          setLiveActivities(prev => [message, ...prev.slice(0, 9)]); // Keep only latest 10
        }
        break;
      
      case 'permission_requested':
        queryClient.invalidateQueries({ queryKey: ['/api/permissions/pending'] });
        toast({
          title: "New Permission Request",
          description: `${message.agent?.name} is requesting permission`,
        });
        break;
      
      case 'agent_progress':
        queryClient.invalidateQueries({ queryKey: ['/api/projects', selectedProject] });
        break;
      
      case 'project_created':
        queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
        setSelectedProject(message.projectId);
        break;
    }
  });

  // Simulate agent work
  const simulateWorkMutation = useMutation({
    mutationFn: async (agentId: string) => {
      const response = await apiRequest('POST', `/api/agents/${agentId}/simulate-work`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', selectedProject] });
    },
    onError: (error) => {
      console.error('Simulate work error:', error);
    },
  });

  const handleProjectCreated = (data: any) => {
    if (data.project) {
      setSelectedProject(data.project.id);
    }
  };

  const handlePermissionClick = (permission: Permission) => {
    const agent = projectData?.agents?.find((a) => a.id === permission.agentId);
    setSelectedPermission(permission);
    setSelectedAgent(agent);
    setIsPermissionModalOpen(true);
  };

  const closePermissionModal = () => {
    setIsPermissionModalOpen(false);
    setSelectedPermission(null);
    setSelectedAgent(null);
  };

  const agents = projectData?.agents || [];
  const tasks = projectData?.tasks || [];
  const activities = projectData?.activities || [];
  const workLogs = projectData?.workLogs || [];
  const activeAgents = agents.filter((agent) => ['working', 'active'].includes(agent.status));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Modern Sidebar */}
      <div className="fixed left-0 top-0 w-64 h-full modern-sidebar shadow-2xl z-10">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 gradient-bg rounded-xl flex items-center justify-center shadow-lg">
              <i className="fas fa-robot text-white text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white" data-testid="text-app-title">AgentFlow</h1>
              <p className="text-sm text-slate-300" data-testid="text-app-subtitle">AI Automation Platform</p>
            </div>
          </div>
        </div>
        
        <nav className="p-4 space-y-2">
          <a href="#" className="flex items-center space-x-3 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium shadow-lg transition-all duration-300" data-testid="link-dashboard">
            <i className="fas fa-home w-5"></i>
            <span>Dashboard</span>
          </a>
          <a href="#" className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-700 hover:text-white font-medium transition-all duration-300" data-testid="link-new-project">
            <i className="fas fa-plus w-5"></i>
            <span>New Project</span>
          </a>
          <a href="#" className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-700 hover:text-white font-medium transition-all duration-300" data-testid="link-agents">
            <i className="fas fa-users w-5"></i>
            <span>Agents</span>
          </a>
          <a href="#" className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-700 hover:text-white font-medium transition-all duration-300" data-testid="link-tasks">
            <i className="fas fa-tasks w-5"></i>
            <span>Tasks</span>
          </a>
          <a href="#" className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-700 hover:text-white font-medium transition-all duration-300" data-testid="link-activity">
            <i className="fas fa-clock w-5"></i>
            <span>Activity Logs</span>
          </a>
          <a href="#" className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-700 hover:text-white font-medium transition-all duration-300" data-testid="link-settings">
            <i className="fas fa-cog w-5"></i>
            <span>Settings</span>
          </a>
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 flex flex-col min-h-screen">
        {/* Floating Header */}
        <header className="floating-header sticky top-0 px-6 py-4 z-20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold gradient-text" data-testid="text-page-title">Project Dashboard</h2>
              <p className="text-slate-600 font-medium" data-testid="text-page-subtitle">Manage and monitor your AI agents</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-white shadow-sm border">
                <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500 animate-pulse shadow-lg shadow-green-500/50' : 'bg-red-500'}`} data-testid="indicator-connection"></div>
                <span className="text-sm font-medium text-slate-700" data-testid="text-connection">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
              <Button variant="ghost" size="sm" className="relative h-10 w-10 rounded-xl hover:bg-white hover:shadow-lg transition-all duration-300" data-testid="button-notifications">
                <Bell className="w-5 h-5 text-slate-700" />
                {pendingPermissions.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 rounded-full text-xs font-bold text-white flex items-center justify-center shadow-lg" data-testid="badge-notification-count">
                    {pendingPermissions.length}
                  </span>
                )}
              </Button>
              <div className="flex items-center space-x-3 px-4 py-2 rounded-xl bg-white shadow-sm border">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center" data-testid="img-user-avatar">
                  <i className="fas fa-user text-white text-sm"></i>
                </div>
                <span className="font-semibold text-slate-700" data-testid="text-username">John Doe</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Main Content Area */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Project Input */}
              <ProjectInput onProjectCreated={handleProjectCreated} />
              
              {/* Modern Stats Cards */}
              {projectData && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card className="glass-card border-0 overflow-hidden" data-testid="card-completed-tasks">
                    <CardContent className="p-6 text-center relative">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full -mr-8 -mt-8 opacity-20"></div>
                      <div className="relative">
                        <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                          <i className="fas fa-check text-white text-lg"></i>
                        </div>
                        <div className="text-3xl font-bold text-slate-800" data-testid="text-completed-count">
                          {tasks.filter((t: any) => t.status === 'completed').length}
                        </div>
                        <div className="text-sm font-medium text-slate-600">Completed Tasks</div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="glass-card border-0 overflow-hidden" data-testid="card-in-progress-tasks">
                    <CardContent className="p-6 text-center relative">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full -mr-8 -mt-8 opacity-20"></div>
                      <div className="relative">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                          <i className="fas fa-cog text-white text-lg animate-spin"></i>
                        </div>
                        <div className="text-3xl font-bold text-slate-800" data-testid="text-progress-count">
                          {tasks.filter((t: any) => t.status === 'in_progress').length}
                        </div>
                        <div className="text-sm font-medium text-slate-600">In Progress</div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="glass-card border-0 overflow-hidden" data-testid="card-pending-tasks">
                    <CardContent className="p-6 text-center relative">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full -mr-8 -mt-8 opacity-20"></div>
                      <div className="relative">
                        <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                          <i className="fas fa-clock text-white text-lg"></i>
                        </div>
                        <div className="text-3xl font-bold text-slate-800" data-testid="text-pending-count">
                          {tasks.filter((t: any) => t.status === 'pending').length}
                        </div>
                        <div className="text-sm font-medium text-slate-600">Pending</div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="glass-card border-0 overflow-hidden" data-testid="card-active-agents">
                    <CardContent className="p-6 text-center relative">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full -mr-8 -mt-8 opacity-20"></div>
                      <div className="relative">
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                          <i className="fas fa-users text-white text-lg"></i>
                        </div>
                        <div className="text-3xl font-bold text-slate-800" data-testid="text-agents-count">
                          {activeAgents.length}
                        </div>
                        <div className="text-sm font-medium text-slate-600">Active Agents</div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Active Agents */}
              {agents.length > 0 && (
                <Card className="glass-card border-0" data-testid="card-active-agents-list">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center" data-testid="text-agents-title">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center mr-3">
                          <Users className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-xl font-bold text-slate-800">Active Agents</span>
                      </span>
                      <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 px-3 py-1 shadow-lg" data-testid="badge-agents-count">
                        {activeAgents.length} Active
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {agents.map((agent: any) => (
                        <AgentCard
                          key={agent.id}
                          agent={agent}
                          onViewDetails={(agentId) => console.log('View details for agent:', agentId)}
                          onSimulateWork={(agentId) => simulateWorkMutation.mutate(agentId)}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar Content */}
            <div className="space-y-6">
              
              {/* Activity Feed */}
              <ActivityFeed
                activities={activities}
                liveActivities={liveActivities}
              />

              {/* Permission Requests */}
              <Card className="glass-card border-0" data-testid="card-permissions">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center" data-testid="text-permissions-title">
                      <div className="w-8 h-8 bg-gradient-to-r from-amber-500 to-orange-600 rounded-lg flex items-center justify-center mr-3">
                        <i className="fas fa-key text-white text-sm"></i>
                      </div>
                      <span className="text-lg font-bold text-slate-800">Permission Requests</span>
                    </span>
                    {pendingPermissions.length > 0 && (
                      <Badge className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 px-3 py-1 animate-pulse shadow-lg" data-testid="badge-permissions-count">
                        {pendingPermissions.length} pending
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    {pendingPermissions.length === 0 ? (
                      <div className="text-center text-slate-500 py-8" data-testid="text-no-permissions">
                        <i className="fas fa-check-circle text-2xl mb-2"></i>
                        <p>No pending requests</p>
                        <p className="text-sm">All permissions are up to date</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {pendingPermissions.map((permission) => {
                          const agent = agents.find((a) => a.id === permission.agentId);
                          return (
                            <div key={permission.id} className="p-3 bg-amber-50 border border-amber-200 rounded-lg" data-testid={`permission-${permission.id}`}>
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h4 className="font-medium text-slate-800" data-testid={`text-permission-title-${permission.id}`}>
                                    {permission.title}
                                  </h4>
                                  <p className="text-sm text-slate-600" data-testid={`text-permission-agent-${permission.id}`}>
                                    {agent?.name || 'Unknown Agent'}
                                  </p>
                                </div>
                                <Badge className="bg-amber-100 text-amber-800" data-testid={`status-permission-${permission.id}`}>
                                  Pending
                                </Badge>
                              </div>
                              <p className="text-sm text-slate-700 mb-3" data-testid={`text-permission-description-${permission.id}`}>
                                {permission.description}
                              </p>
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  onClick={() => handlePermissionClick(permission)}
                                  className="text-xs"
                                  data-testid={`button-view-permission-${permission.id}`}
                                >
                                  View Details
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Project Progress */}
              {projectData && (
                <Card data-testid="card-project-progress">
                  <CardHeader>
                    <CardTitle className="flex items-center" data-testid="text-progress-title">
                      <Activity className="w-5 h-5 text-green-500 mr-3" />
                      Project Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-slate-700">Overall Completion</span>
                          <span className="text-sm text-slate-500" data-testid="text-overall-percentage">
                            {tasks.length > 0 ? Math.round((tasks.filter((t: any) => t.status === 'completed').length / tasks.length) * 100) : 0}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-3">
                          <div 
                            className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                            style={{ 
                              width: `${tasks.length > 0 ? Math.round((tasks.filter((t: any) => t.status === 'completed').length / tasks.length) * 100) : 0}%` 
                            }}
                            data-testid="progress-overall"
                          ></div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 pt-2">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-slate-800" data-testid="text-total-tasks">
                            {tasks.length}
                          </div>
                          <div className="text-sm text-slate-500">Total Tasks</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-slate-800" data-testid="text-total-agents">
                            {agents.length}
                          </div>
                          <div className="text-sm text-slate-500">Total Agents</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Work Details and Task Breakdown */}
          <div className="mt-6 grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Agent Work Details */}
            {agents.length > 0 && (
              <WorkLogsPanel
                agents={agents}
                workLogs={workLogs}
              />
            )}
            
            {/* Task Breakdown */}
            {tasks.length > 0 && (
              <TaskBreakdown
                tasks={tasks}
                agents={agents}
                workLogs={workLogs}
              />
            )}
          </div>
        </main>
      </div>

      {/* Permission Modal */}
      <PermissionModal
        permission={selectedPermission}
        agent={selectedAgent}
        isOpen={isPermissionModalOpen}
        onClose={closePermissionModal}
      />
    </div>
  );
}
