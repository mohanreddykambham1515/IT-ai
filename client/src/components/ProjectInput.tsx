import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface ProjectInputProps {
  onProjectCreated?: (data: any) => void;
}

export default function ProjectInput({ onProjectCreated }: ProjectInputProps) {
  const [description, setDescription] = useState('');
  const [autoCreateAgents, setAutoCreateAgents] = useState(true);
  const [requireApproval, setRequireApproval] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createProjectMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/projects/process', data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Project Created Successfully",
        description: `Created ${data.agents?.length || 0} agents and ${data.tasks?.length || 0} tasks`,
      });
      setDescription('');
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      if (onProjectCreated) {
        onProjectCreated(data);
      }
    },
    onError: (error) => {
      toast({
        title: "Error Creating Project",
        description: "Failed to process your project. Please try again.",
        variant: "destructive",
      });
      console.error('Project creation error:', error);
    },
  });

  const handleSubmit = () => {
    if (!description.trim()) {
      toast({
        title: "Description Required",
        description: "Please provide a project description",
        variant: "destructive",
      });
      return;
    }

    createProjectMutation.mutate({
      description: description.trim(),
      autoCreateAgents,
      requireApproval,
    });
  };

  return (
    <Card className="glass-card border-0" data-testid="card-project-input">
      <CardContent className="p-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
            <i className="fas fa-rocket text-white"></i>
          </div>
          <h3 className="text-xl font-bold text-slate-800" data-testid="text-project-title">
            Create New Project
          </h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2" data-testid="label-description">
              Project Description
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your project requirements in detail..."
              className="resize-none"
              rows={4}
              disabled={createProjectMutation.isPending}
              data-testid="textarea-description"
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="auto-create"
                  checked={autoCreateAgents}
                  onCheckedChange={(checked) => setAutoCreateAgents(!!checked)}
                  disabled={createProjectMutation.isPending}
                  data-testid="checkbox-auto-create"
                />
                <label 
                  htmlFor="auto-create" 
                  className="text-sm text-slate-600 cursor-pointer"
                  data-testid="label-auto-create"
                >
                  Auto-create agents
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="require-approval"
                  checked={requireApproval}
                  onCheckedChange={(checked) => setRequireApproval(!!checked)}
                  disabled={createProjectMutation.isPending}
                  data-testid="checkbox-require-approval"
                />
                <label 
                  htmlFor="require-approval" 
                  className="text-sm text-slate-600 cursor-pointer"
                  data-testid="label-require-approval"
                >
                  Require approval
                </label>
              </div>
            </div>
            <Button
              onClick={handleSubmit}
              disabled={createProjectMutation.isPending || !description.trim()}
              className="modern-button px-8 py-3 text-white font-semibold rounded-xl border-0"
              data-testid="button-start-project"
            >
              {createProjectMutation.isPending ? (
                <span className="flex items-center space-x-2">
                  <i className="fas fa-spinner animate-spin"></i>
                  <span>Processing...</span>
                </span>
              ) : (
                <span className="flex items-center space-x-2">
                  <i className="fas fa-rocket"></i>
                  <span>Launch Project</span>
                </span>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
