
export type ReportsPeriod = 7 | 30 | 90;

export type ReportsData = {
  period: ReportsPeriod;
  overview: {
    totalProjects: number;
    totalTasks: number;
    completedTasks: number;
    activeTasks: number;
    overdueTasks: number;
    completionRate: number;
  };
  statusDistribution: {
    status: string;
    label: string;
    count: number;
  }[];
  priorityDistribution: {
    priority: string;
    label: string;
    count: number;
  }[];
  productivity: {
    date: string;
    label: string;
    completed: number;
  }[];
  projects: {
    id: string;
    name: string;
    totalTasks: number;
    completedTasks: number;
    activeTasks: number;
    overdueTasks: number;
    progress: number;
  }[];
};
