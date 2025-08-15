import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Clock, Cog } from 'lucide-react';

interface TaskBreakdownProps {
  tasks: any[];
  agents: any[];
  workLogs?: any[];
}

export default function TaskBreakdown({ tasks, agents, workLogs = [] }: TaskBreakdownProps) {
  const getTasksByCategory = () => {
    const categories = ['frontend', 'backend', 'design', 'security', 'testing'];
    return categories.map(category => ({
      name: category,
      displayName: category.charAt(0).toUpperCase() + category.slice(1) + ' Development',
      tasks: tasks.filter(task => task.category === category),
    })).filter(category => category.tasks.length > 0);
  };

  const getAgentName = (agentId: string) => {
    const agent = agents.find(a => a.id === agentId);
    return agent?.name || 'Unassigned';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'in_progress': return <Cog className="w-4 h-4 text-blue-600 animate-spin" />;
      case 'pending': return <Clock className="w-4 h-4 text-slate-600" />;
      case 'blocked': return <Clock className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-slate-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-slate-100 text-slate-800';
      case 'blocked': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getCategoryProgress = (categoryTasks: any[]) => {
    if (categoryTasks.length === 0) return 0;
    const completedTasks = categoryTasks.filter(task => task.status === 'completed').length;
    return Math.round((completedTasks / categoryTasks.length) * 100);
  };

  const getCategoryStatus = (categoryTasks: any[]) => {
    const hasInProgress = categoryTasks.some(task => task.status === 'in_progress');
    const allCompleted = categoryTasks.every(task => task.status === 'completed');
    const hasBlocked = categoryTasks.some(task => task.status === 'blocked');

    if (allCompleted) return 'Completed';
    if (hasBlocked) return 'Blocked';
    if (hasInProgress) return 'In Progress';
    return 'Pending';
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const categorizedTasks = getTasksByCategory();

  return (
    <Card data-testid="card-task-breakdown">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-800 flex items-center" data-testid="text-breakdown-title">
          <i className="fas fa-tasks text-indigo-500 mr-3"></i>
          Task Breakdown & Work Logs
        </CardTitle>
      </CardHeader>
      <CardContent>
        {categorizedTasks.length === 0 ? (
          <div className="text-center text-slate-500 py-8" data-testid="text-no-tasks">
            <i className="fas fa-clipboard-list text-2xl mb-2"></i>
            <p>No tasks available</p>
            <p className="text-sm">Tasks will appear here once a project is created</p>
          </div>
        ) : (
          <div className="space-y-6">
            {categorizedTasks.map((category) => (
              <div key={category.name} className="border border-slate-200 rounded-lg overflow-hidden" data-testid={`category-${category.name}`}>
                {/* Category Header */}
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-slate-800" data-testid={`text-category-${category.name}`}>
                      {category.displayName}
                    </h4>
                    <div className="flex items-center space-x-3">
                      <div className="text-sm text-slate-600" data-testid={`text-progress-${category.name}`}>
                        {getCategoryProgress(category.tasks)}% Complete
                      </div>
                      <Badge className={`text-sm ${getStatusColor(getCategoryStatus(category.tasks).toLowerCase().replace(' ', '_'))}`} data-testid={`status-category-${category.name}`}>
                        {getCategoryStatus(category.tasks)}
                      </Badge>
                    </div>
                  </div>
                  <div className="mt-2">
                    <Progress value={getCategoryProgress(category.tasks)} className="h-2" data-testid={`progress-category-${category.name}`} />
                  </div>
                </div>

                {/* Tasks List */}
                <div className="p-6">
                  <div className="space-y-4">
                    {category.tasks.map((task) => (
                      <div key={task.id} className="flex items-start space-x-4 p-4 bg-slate-50 rounded-lg" data-testid={`task-${task.id}`}>
                        <div className="mt-1" data-testid={`icon-task-${task.id}`}>
                          {getStatusIcon(task.status)}
                        </div>
                        <div className="flex-1">
                          <h5 className="font-medium text-slate-800" data-testid={`text-task-title-${task.id}`}>
                            {task.title}
                          </h5>
                          <p className="text-sm text-slate-600 mb-2" data-testid={`text-task-description-${task.id}`}>
                            {task.description}
                          </p>
                          
                          {task.status === 'in_progress' && (
                            <div className="mb-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-slate-600">Progress</span>
                                <span className="text-xs text-slate-600" data-testid={`text-task-progress-${task.id}`}>
                                  Estimated: {task.estimatedDuration ? formatDuration(task.estimatedDuration) : 'Unknown'}
                                </span>
                              </div>
                              <Progress value={Math.random() * 100} className="h-1.5" data-testid={`progress-task-${task.id}`} />
                            </div>
                          )}
                          
                          <div className="flex items-center space-x-4 text-xs text-slate-500">
                            <span data-testid={`text-task-agent-${task.id}`}>
                              {task.agentId ? `Assigned to ${getAgentName(task.agentId)}` : 'Pending assignment'}
                            </span>
                            {task.priority && (
                              <>
                                <span>•</span>
                                <span data-testid={`text-task-priority-${task.id}`}>
                                  Priority: {task.priority}/5
                                </span>
                              </>
                            )}
                            {task.estimatedDuration && (
                              <>
                                <span>•</span>
                                <span data-testid={`text-task-duration-${task.id}`}>
                                  Est: {formatDuration(task.estimatedDuration)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
