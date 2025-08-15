import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Clock, User, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import type { Agent, WorkLog } from '@shared/schema';

interface WorkLogsPanelProps {
  agents: Agent[];
  workLogs: WorkLog[];
  className?: string;
}

export default function WorkLogsPanel({ agents, workLogs, className = "" }: WorkLogsPanelProps) {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);

  const getAgentName = (agentId: string) => {
    const agent = agents.find(a => a.id === agentId);
    return agent?.name || 'Unknown Agent';
  };

  const getAgentColor = (agentId: string) => {
    const agent = agents.find(a => a.id === agentId);
    switch (agent?.color) {
      case 'blue': return 'bg-blue-100 text-blue-800';
      case 'green': return 'bg-green-100 text-green-800';
      case 'purple': return 'bg-purple-100 text-purple-800';
      case 'orange': return 'bg-orange-100 text-orange-800';
      case 'indigo': return 'bg-indigo-100 text-indigo-800';
      case 'teal': return 'bg-teal-100 text-teal-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return 'Instant';
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const formatTimeAgo = (timestamp: string | Date) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
    
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  };

  const getWorkLogsByAgent = (agentId: string) => {
    return workLogs
      .filter(log => log.agentId === agentId)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 10); // Latest 10 logs per agent
  };

  const getAllWorkLogs = () => {
    return workLogs
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 20); // Latest 20 logs overall
  };

  const getStepIcon = (step: string) => {
    if (step.toLowerCase().includes('completed') || step.toLowerCase().includes('finished')) {
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    }
    if (step.toLowerCase().includes('error') || step.toLowerCase().includes('failed')) {
      return <AlertCircle className="w-4 h-4 text-red-600" />;
    }
    if (step.toLowerCase().includes('permission') || step.toLowerCase().includes('approval')) {
      return <User className="w-4 h-4 text-orange-600" />;
    }
    return <ArrowRight className="w-4 h-4 text-blue-600" />;
  };

  const workingAgents = agents.filter(agent => 
    ['working', 'active', 'requesting_permission'].includes(agent.status)
  );

  return (
    <Card className={className} data-testid="card-work-logs">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-800 flex items-center" data-testid="text-work-logs-title">
          <i className="fas fa-clipboard-list text-purple-500 mr-3"></i>
          Agent Work Details
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3" data-testid="tabs-work-logs">
            <TabsTrigger value="all" data-testid="tab-all-logs">All Work</TabsTrigger>
            <TabsTrigger value="by-agent" data-testid="tab-by-agent">By Agent</TabsTrigger>
            <TabsTrigger value="current" data-testid="tab-current-work">Current Work</TabsTrigger>
          </TabsList>

          {/* All Work Logs */}
          <TabsContent value="all" data-testid="content-all-logs">
            <ScrollArea className="h-80">
              {getAllWorkLogs().length === 0 ? (
                <div className="text-center text-slate-500 py-8" data-testid="text-no-work-logs">
                  <i className="fas fa-file-alt text-2xl mb-2"></i>
                  <p>No work logs yet</p>
                  <p className="text-sm">Agent activities will appear here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {getAllWorkLogs().map((log) => (
                    <div key={log.id} className="border border-slate-200 rounded-lg p-4" data-testid={`work-log-${log.id}`}>
                      <div className="flex items-start space-x-3">
                        <div className="mt-1" data-testid={`icon-step-${log.id}`}>
                          {getStepIcon(log.step)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-slate-800" data-testid={`text-step-${log.id}`}>
                              {log.step}
                            </h4>
                            <div className="flex items-center space-x-2">
                              <Badge className={`text-xs ${getAgentColor(log.agentId)}`} data-testid={`badge-agent-${log.id}`}>
                                {getAgentName(log.agentId)}
                              </Badge>
                              {log.duration && (
                                <span className="text-xs text-slate-500" data-testid={`text-duration-${log.id}`}>
                                  {formatDuration(log.duration)}
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-slate-700 mb-2" data-testid={`text-explanation-${log.id}`}>
                            {log.explanation}
                          </p>
                          {log.result && (
                            <div className="bg-slate-50 p-2 rounded border text-sm" data-testid={`text-result-${log.id}`}>
                              <strong className="text-slate-600">Result:</strong> {log.result}
                            </div>
                          )}
                          <p className="text-xs text-slate-500 mt-2" data-testid={`text-timestamp-${log.id}`}>
                            {formatTimeAgo(log.createdAt || '')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          {/* By Agent */}
          <TabsContent value="by-agent" data-testid="content-by-agent">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  onClick={() => setSelectedAgent(null)}
                  className={`px-3 py-1 rounded-full text-sm ${
                    !selectedAgent ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-600'
                  }`}
                  data-testid="button-all-agents"
                >
                  All Agents
                </button>
                {workingAgents.map((agent) => (
                  <button
                    key={agent.id}
                    onClick={() => setSelectedAgent(agent.id)}
                    className={`px-3 py-1 rounded-full text-sm ${
                      selectedAgent === agent.id ? getAgentColor(agent.id) : 'bg-slate-100 text-slate-600'
                    }`}
                    data-testid={`button-agent-${agent.id}`}
                  >
                    {agent.name}
                  </button>
                ))}
              </div>
              
              <ScrollArea className="h-64">
                {selectedAgent ? (
                  <div className="space-y-3">
                    {getWorkLogsByAgent(selectedAgent).map((log) => (
                      <div key={log.id} className="bg-slate-50 p-3 rounded-lg" data-testid={`agent-log-${log.id}`}>
                        <div className="flex items-center space-x-2 mb-2">
                          {getStepIcon(log.step)}
                          <h5 className="font-medium text-slate-800" data-testid={`text-agent-step-${log.id}`}>
                            {log.step}
                          </h5>
                          {log.duration && (
                            <span className="text-xs text-slate-500" data-testid={`text-agent-duration-${log.id}`}>
                              {formatDuration(log.duration)}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-700" data-testid={`text-agent-explanation-${log.id}`}>
                          {log.explanation}
                        </p>
                        {log.result && (
                          <p className="text-xs text-slate-600 mt-1" data-testid={`text-agent-result-${log.id}`}>
                            <strong>Result:</strong> {log.result}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-slate-500 py-8" data-testid="text-select-agent">
                    <i className="fas fa-user-friends text-2xl mb-2"></i>
                    <p>Select an agent to view their work details</p>
                  </div>
                )}
              </ScrollArea>
            </div>
          </TabsContent>

          {/* Current Work */}
          <TabsContent value="current" data-testid="content-current-work">
            <div className="space-y-4">
              {workingAgents.length === 0 ? (
                <div className="text-center text-slate-500 py-8" data-testid="text-no-working-agents">
                  <i className="fas fa-coffee text-2xl mb-2"></i>
                  <p>No agents currently working</p>
                  <p className="text-sm">Create a project to start agent work</p>
                </div>
              ) : (
                workingAgents.map((agent) => (
                  <div key={agent.id} className="border border-slate-200 rounded-lg p-4" data-testid={`current-work-${agent.id}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getAgentColor(agent.id).replace('text-', 'text-').replace('bg-', 'bg-')}`} data-testid={`avatar-current-${agent.id}`}>
                          <i className={agent.avatar || "fas fa-robot text-sm"}></i>
                        </div>
                        <div>
                          <h4 className="font-medium text-slate-800" data-testid={`text-current-name-${agent.id}`}>
                            {agent.name}
                          </h4>
                          <p className="text-sm text-slate-600" data-testid={`text-current-role-${agent.id}`}>
                            {agent.role}
                          </p>
                        </div>
                      </div>
                      <Badge className={`text-xs ${getAgentColor(agent.id)}`} data-testid={`status-current-${agent.id}`}>
                        {agent.status === 'working' ? 'Working' : 
                         agent.status === 'requesting_permission' ? 'Waiting for approval' : 'Active'}
                      </Badge>
                    </div>
                    
                    {agent.currentTask && (
                      <div className="mb-3">
                        <p className="text-sm text-slate-700" data-testid={`text-current-task-${agent.id}`}>
                          <strong>Current Task:</strong> {agent.currentTask}
                        </p>
                        <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
                          <div 
                            className="h-2 rounded-full bg-blue-600 transition-all duration-500"
                            style={{ width: `${agent.progress || 0}%` }}
                            data-testid={`progress-current-${agent.id}`}
                          ></div>
                        </div>
                        <p className="text-xs text-slate-500 mt-1" data-testid={`text-current-progress-${agent.id}`}>
                          {agent.progress || 0}% complete
                        </p>
                      </div>
                    )}

                    <div className="bg-blue-50 p-3 rounded-lg">
                      <h5 className="font-medium text-blue-800 mb-1" data-testid={`text-recent-activity-${agent.id}`}>
                        Recent Activity:
                      </h5>
                      {getWorkLogsByAgent(agent.id).slice(0, 3).map((log, index) => (
                        <div key={log.id} className="text-sm text-blue-700 mb-1" data-testid={`text-recent-log-${agent.id}-${index}`}>
                          • {log.step} - {log.explanation.slice(0, 100)}
                          {log.explanation.length > 100 && '...'}
                        </div>
                      ))}
                      {getWorkLogsByAgent(agent.id).length === 0 && (
                        <p className="text-sm text-blue-700" data-testid={`text-no-recent-${agent.id}`}>
                          No recent activity logged
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}