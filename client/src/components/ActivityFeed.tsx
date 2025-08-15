import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Activity } from '@shared/schema';

interface ActivityFeedProps {
  activities: Activity[];
  liveActivities?: any[];
  className?: string;
}

export default function ActivityFeed({ activities, liveActivities = [], className = "" }: ActivityFeedProps) {
  const [allActivities, setAllActivities] = useState<any[]>([]);

  useEffect(() => {
    // Combine stored activities with live activities
    const combined = [
      ...liveActivities.map(live => ({
        ...live,
        id: `live-${Date.now()}-${Math.random()}`,
        type: 'live_activity',
        createdAt: live.timestamp || new Date(),
      })),
      ...activities,
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    setAllActivities(combined.slice(0, 20)); // Keep only latest 20
  }, [activities, liveActivities]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'agent_created': return 'fas fa-user-plus';
      case 'task_started': return 'fas fa-play';
      case 'task_completed': return 'fas fa-check';
      case 'permission_requested': return 'fas fa-key';
      case 'permission_approved': return 'fas fa-check-circle';
      case 'permission_denied': return 'fas fa-times-circle';
      case 'work_update': 
      case 'live_activity': return 'fas fa-cog';
      default: return 'fas fa-info-circle';
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'agent_created': return 'bg-blue-500';
      case 'task_started': return 'bg-green-500';
      case 'task_completed': return 'bg-green-600';
      case 'permission_requested': return 'bg-amber-500';
      case 'permission_approved': return 'bg-green-500';
      case 'permission_denied': return 'bg-red-500';
      case 'work_update':
      case 'live_activity': return 'bg-purple-500';
      default: return 'bg-slate-500';
    }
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

  return (
    <Card className={`glass-card border-0 ${className}`} data-testid="card-activity-feed">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-bold text-slate-800 flex items-center" data-testid="text-activity-title">
          <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg flex items-center justify-center mr-3">
            <i className="fas fa-rss text-white text-sm"></i>
          </div>
          <span>Live Activity</span>
          {liveActivities.length > 0 && (
            <Badge className="ml-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 px-2 py-1 animate-pulse shadow-lg" data-testid="badge-live-count">
              {liveActivities.length} live
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <ScrollArea className="h-80">
          <div className="space-y-4">
            {allActivities.length === 0 ? (
              <div className="text-center text-slate-500 py-8" data-testid="text-no-activities">
                <i className="fas fa-clock text-2xl mb-2"></i>
                <p>No activities yet</p>
                <p className="text-sm">Activities will appear here as agents start working</p>
              </div>
            ) : (
              allActivities.map((activity, index) => (
                <div 
                  key={activity.id || index}
                  className={`flex items-start space-x-3 ${activity.type === 'live_activity' ? 'animate-fadeIn' : ''}`}
                  data-testid={`activity-${activity.id || index}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${getActivityColor(activity.type)} ${activity.type === 'live_activity' ? 'animate-pulse' : ''}`} data-testid={`icon-activity-${activity.id || index}`}>
                    <i className={`${getActivityIcon(activity.type)} text-white text-xs`}></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-800" data-testid={`text-message-${activity.id || index}`}>
                      {activity.message}
                    </p>
                    <p className="text-xs text-slate-500 mt-1" data-testid={`text-timestamp-${activity.id || index}`}>
                      {formatTimeAgo(activity.createdAt || activity.timestamp)}
                      {activity.type === 'live_activity' && (
                        <Badge className="ml-2 bg-green-100 text-green-700 text-xs" data-testid={`badge-live-${activity.id || index}`}>
                          LIVE
                        </Badge>
                      )}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
