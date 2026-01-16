export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'inwork' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate: Date;
  progress: number;
  assignees: string[];
  imageUrl?: string;
}

export interface ScheduledCall {
  id: string;
  title: string;
  time: string;
  date: Date;
  hasJoinButton?: boolean;
}
