import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Download, Shield, Clock } from 'lucide-react';

interface PermissionModalProps {
  permission: any;
  agent: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function PermissionModal({ permission, agent, isOpen, onClose }: PermissionModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const reviewMutation = useMutation({
    mutationFn: async ({ action, reason }: { action: 'approve' | 'deny'; reason?: string }) => {
      const response = await apiRequest('POST', `/api/permissions/${permission.id}/review`, {
        action,
        reason,
      });
      return response.json();
    },
    onSuccess: (data, variables) => {
      toast({
        title: variables.action === 'approve' ? "Permission Approved" : "Permission Denied",
        description: `${agent?.name} has been notified of your decision`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/permissions/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to process permission request",
        variant: "destructive",
      });
      console.error('Permission review error:', error);
    },
  });

  const handleApprove = () => {
    reviewMutation.mutate({ action: 'approve' });
  };

  const handleDeny = () => {
    reviewMutation.mutate({ action: 'deny' });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (!permission || !agent) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl" data-testid="modal-permission-details">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl font-semibold text-slate-800" data-testid="text-modal-title">
            <Shield className="w-5 h-5 text-orange-500 mr-3" />
            Permission Request Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Agent Information */}
          <div>
            <h4 className="font-medium text-slate-800 mb-2" data-testid="text-agent-info">Agent Information</h4>
            <Card className="bg-slate-50" data-testid="card-agent-info">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3 mb-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    agent.color === 'orange' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                  }`} data-testid="img-agent-avatar">
                    <i className={agent.avatar || "fas fa-robot"}></i>
                  </div>
                  <div>
                    <h5 className="font-medium text-slate-800" data-testid="text-agent-name">{agent.name}</h5>
                    <p className="text-sm text-slate-600" data-testid="text-agent-role">{agent.role}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-700" data-testid="text-agent-description">
                  {agent.description}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Request Details */}
          <div>
            <h4 className="font-medium text-slate-800 mb-2" data-testid="text-request-details">Requested Action</h4>
            <Card className="bg-slate-50" data-testid="card-request-details">
              <CardContent className="p-4">
                <h5 className="font-medium text-slate-800 mb-2 flex items-center" data-testid="text-request-title">
                  <Download className="w-4 h-4 mr-2" />
                  {permission.title}
                </h5>
                <p className="text-sm text-slate-700 mb-4" data-testid="text-request-description">
                  {permission.description}
                </p>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total Download Size:</span>
                    <span className="font-medium text-slate-800" data-testid="text-total-size">
                      {formatFileSize(permission.totalSize || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Request Type:</span>
                    <Badge className="bg-blue-100 text-blue-800" data-testid="badge-request-type">
                      {permission.requestType}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Estimated Time:</span>
                    <span className="text-slate-800" data-testid="text-estimated-time">2-3 minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Security Impact:</span>
                    <span className="text-green-600 font-medium" data-testid="text-security-impact">Low Risk</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Files List */}
          {permission.resources && permission.resources.length > 0 && (
            <div>
              <h4 className="font-medium text-slate-800 mb-2" data-testid="text-files-list">Files to be Downloaded</h4>
              <Card className="bg-slate-50" data-testid="card-files-list">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    {permission.resources.map((resource: any, index: number) => (
                      <div key={index} className="flex items-center justify-between py-2 border-b border-slate-200 last:border-b-0" data-testid={`file-${index}`}>
                        <div>
                          <p className="text-sm font-medium text-slate-800" data-testid={`file-name-${index}`}>
                            {resource.name}
                          </p>
                          <p className="text-xs text-slate-600" data-testid={`file-type-${index}`}>
                            {resource.type || 'Unknown type'}
                          </p>
                        </div>
                        <span className="text-sm text-slate-600" data-testid={`file-size-${index}`}>
                          {resource.size}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Why Needed */}
          <div>
            <Card className="bg-blue-50 border-blue-200" data-testid="card-reason">
              <CardContent className="p-4">
                <h5 className="font-medium text-blue-800 mb-1 flex items-center" data-testid="text-why-needed">
                  <Clock className="w-4 h-4 mr-2" />
                  Why this is needed:
                </h5>
                <p className="text-sm text-blue-700" data-testid="text-reason">
                  {permission.reason}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={reviewMutation.isPending}
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeny}
            disabled={reviewMutation.isPending}
            data-testid="button-deny"
          >
            <i className="fas fa-times mr-2"></i>
            Deny Request
          </Button>
          <Button
            onClick={handleApprove}
            disabled={reviewMutation.isPending}
            className="bg-green-600 hover:bg-green-700"
            data-testid="button-approve"
          >
            <i className="fas fa-check mr-2"></i>
            {reviewMutation.isPending ? "Processing..." : "Approve & Download"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
