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
    <Card className="agent-card overflow-hidden" data-testid={`card-agent-${agent.id}`}>
      <CardContent className="p-6 relative">
        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full -mr-10 -mt-10 opacity-50"></div>
        <div className="flex items-start justify-between relative">
          <div className="flex items-start space-x-4 flex-1">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${getAvatarColor(agent.color)} shadow-lg`} data-testid={`img-avatar-${agent.id}`}>
              <i className={`${agent.avatar || "fas fa-robot"} text-lg`} data-testid={`icon-avatar-${agent.id}`}></i>
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-slate-800 text-lg" data-testid={`text-name-${agent.id}`}>
                {agent.name}
              </h4>
              <p className="text-sm text-slate-600 mb-3 font-medium" data-testid={`text-role-${agent.id}`}>
                {agent.role}
              </p>
              <div className="flex items-center space-x-4">
                <span className="flex items-center space-x-2 text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded-lg" data-testid={`text-time-${agent.id}`}>
                  <Clock className="w-3 h-3" />
                  <span>{formatTimeAgo(agent.timeStarted)}</span>
                </span>
                <span className="flex items-center space-x-2 text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded-lg" data-testid={`text-tasks-${agent.id}`}>
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{agent.completedTasks}/{agent.totalTasks} tasks</span>
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className={`text-xs font-semibold px-3 py-1 ${getStatusColor(agent.status)} border-0 shadow-sm`} data-testid={`status-${agent.id}`}>
              {getStatusText(agent.status)}
            </Badge>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-xl hover:bg-slate-100 transition-colors duration-200" data-testid={`button-more-${agent.id}`}>
              <MoreVertical className="h-4 w-4 text-slate-500" />
            </Button>
          </div>
        </div>
        
        {agent.currentTask && (
          <div className="mt-5 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-slate-700" data-testid={`text-current-task-${agent.id}`}>
                📋 {agent.currentTask}
              </span>
              <span className="text-sm font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-lg" data-testid={`text-progress-${agent.id}`}>
                {agent.progress}%
              </span>
            </div>
            <div className="w-full bg-white rounded-full h-3 shadow-inner">
              <div 
                className={`h-3 rounded-full transition-all duration-500 ${getProgressColor(agent.color)} shadow-sm`}
                style={{ width: `${agent.progress}%` }}
                data-testid={`progress-bar-${agent.id}`}
              ></div>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewDetails?.(agent.id)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-xl px-4 py-2 transition-all duration-200"
            data-testid={`button-details-${agent.id}`}
          >
            <span className="flex items-center space-x-1">
              <span>View Details</span>
              <i className="fas fa-arrow-right text-xs"></i>
            </span>
          </Button>
          
          {onSimulateWork && agent.status === 'working' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSimulateWork(agent.id)}
              className="text-xs font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0 hover:from-emerald-600 hover:to-teal-700 rounded-xl px-4 py-2 transition-all duration-200 shadow-sm"
              data-testid={`button-simulate-${agent.id}`}
            >
              <span className="flex items-center space-x-1">
                <i className="fas fa-play text-xs"></i>
                <span>Simulate Work</span>
              </span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
