import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Clock, CheckCircle2, MoreVertical } from 'lucide-react';

interface AgentCardProps {
  agent: {
    id: string;
    name: string;
    role: string;
    description: string;
    status: string;
    currentTask?: string;
    progress: number;
    completedTasks: number;
    totalTasks: number;
    timeStarted: string;
    avatar?: string;
    color?: string;
  };
  onViewDetails?: (agentId: string) => void;
  onSimulateWork?: (agentId: string) => void;
}

export default function AgentCard({ agent, onViewDetails, onSimulateWork }: AgentCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'working': return 'bg-green-100 text-green-800';
      case 'waiting': return 'bg-slate-100 text-slate-800';
      case 'requesting_permission': return 'bg-amber-100 text-amber-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'working': return 'Working';
      case 'waiting': return 'Waiting';
      case 'requesting_permission': return 'Requesting Permission';
      case 'completed': return 'Completed';
      default: return 'Active';
    }
  };

  const getAvatarColor = (color?: string) => {
    switch (color) {
      case 'blue': return 'bg-blue-100 text-blue-600';
      case 'green': return 'bg-green-100 text-green-600';
      case 'purple': return 'bg-purple-100 text-purple-600';
      case 'orange': return 'bg-orange-100 text-orange-600';
      case 'indigo': return 'bg-indigo-100 text-indigo-600';
      case 'teal': return 'bg-teal-100 text-teal-600';
      default: return 'bg-blue-100 text-blue-600';
    }
  };

  const getProgressColor = (color?: string) => {
    switch (color) {
      case 'green': return 'bg-green-600';
      case 'purple': return 'bg-purple-600';
      case 'orange': return 'bg-orange-600';
      case 'indigo': return 'bg-indigo-600';
      case 'teal': return 'bg-teal-600';
      default: return 'bg-blue-600';
    }
  };

  const formatTimeAgo = (timeStarted: string) => {
    const startTime = new Date(timeStarted);
    const now = new Date();
    const diffMs = now.getTime() - startTime.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
  };

  return (
    <Card className="agent-card transition-all duration-300 hover:shadow-md hover:-translate-y-1" data-testid={`card-agent-${agent.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4 flex-1">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getAvatarColor(agent.color)}`} data-testid={`img-avatar-${agent.id}`}>
              <i className={agent.avatar || "fas fa-robot"} data-testid={`icon-avatar-${agent.id}`}></i>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-slate-800" data-testid={`text-name-${agent.id}`}>
                {agent.name}
              </h4>
              <p className="text-sm text-slate-600 mb-2" data-testid={`text-role-${agent.id}`}>
                {agent.role}
              </p>
              <div className="flex items-center space-x-4">
                <span className="flex items-center space-x-2 text-sm text-slate-500" data-testid={`text-time-${agent.id}`}>
                  <Clock className="w-4 h-4" />
                  <span>{formatTimeAgo(agent.timeStarted)}</span>
                </span>
                <span className="flex items-center space-x-2 text-sm text-slate-500" data-testid={`text-tasks-${agent.id}`}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{agent.completedTasks}/{agent.totalTasks} tasks</span>
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className={`text-xs font-medium ${getStatusColor(agent.status)}`} data-testid={`status-${agent.id}`}>
              {getStatusText(agent.status)}
            </Badge>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" data-testid={`button-more-${agent.id}`}>
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {agent.currentTask && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600" data-testid={`text-current-task-${agent.id}`}>
                Current Task: {agent.currentTask}
              </span>
              <span className="text-sm text-slate-500" data-testid={`text-progress-${agent.id}`}>
                {agent.progress}%
              </span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(agent.color)}`}
                style={{ width: `${agent.progress}%` }}
                data-testid={`progress-bar-${agent.id}`}
              ></div>
            </div>
          </div>
        )}

        <div className="mt-4 flex justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewDetails?.(agent.id)}
            className="text-xs"
            data-testid={`button-details-${agent.id}`}
          >
            View Details →
          </Button>
          
          {onSimulateWork && agent.status === 'working' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSimulateWork(agent.id)}
              className="text-xs"
              data-testid={`button-simulate-${agent.id}`}
            >
              Simulate Progress
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
