/**
 * Advanced Planning Tools
 * 
 * These tools provide sophisticated project planning capabilities
 * including effort estimation, risk analysis, and timeline planning
 */

export interface TaskEstimate {
  taskType: string;
  complexity: 'simple' | 'medium' | 'complex' | 'very-complex';
  estimatedHours: number;
  confidenceLevel: number; // 0-100
  riskFactors: string[];
}

export interface ProjectTimeline {
  totalDuration: number; // in days
  phases: {
    name: string;
    duration: number;
    tasks: string[];
    dependencies: string[];
  }[];
  criticalPath: string[];
  milestones: {
    name: string;
    date: string;
    criteria: string[];
  }[];
}

/**
 * Estimate effort for different types of tasks
 */
export function estimateTaskEffort(description: string, context?: string): TaskEstimate {
  // Simple heuristic-based estimation
  const words = description.toLowerCase().split(' ');
  
  // Complexity indicators
  const complexityIndicators = {
    simple: ['fix', 'update', 'change', 'small', 'minor'],
    medium: ['create', 'add', 'implement', 'build', 'develop'],
    complex: ['integrate', 'design', 'architecture', 'system', 'full'],
    'very-complex': ['platform', 'migration', 'overhaul', 'complete', 'enterprise']
  };

  let complexity: TaskEstimate['complexity'] = 'medium';
  let baseHours = 4;

  for (const [level, indicators] of Object.entries(complexityIndicators)) {
    if (indicators.some(indicator => words.includes(indicator))) {
      complexity = level as TaskEstimate['complexity'];
      break;
    }
  }

  // Adjust base hours based on complexity
  const multipliers = {
    simple: 0.5,
    medium: 1,
    complex: 2.5,
    'very-complex': 8
  };

  baseHours *= multipliers[complexity];

  // Additional factors
  const riskFactors: string[] = [];
  if (words.some(word => ['new', 'unfamiliar', 'experimental'].includes(word))) {
    baseHours *= 1.5;
    riskFactors.push('New/unfamiliar technology');
  }

  if (words.some(word => ['api', 'integration', 'external'].includes(word))) {
    baseHours *= 1.3;
    riskFactors.push('External dependencies');
  }

  if (words.some(word => ['security', 'performance', 'scalability'].includes(word))) {
    baseHours *= 1.4;
    riskFactors.push('Non-functional requirements');
  }

  // Confidence based on specificity
  const confidenceLevel = Math.max(40, Math.min(90, 70 - (riskFactors.length * 15)));

  return {
    taskType: detectTaskType(description),
    complexity,
    estimatedHours: Math.round(baseHours * 10) / 10,
    confidenceLevel,
    riskFactors
  };
}

/**
 * Detect the type of task based on description
 */
function detectTaskType(description: string): string {
  const words = description.toLowerCase();
  
  if (words.includes('design') || words.includes('ui') || words.includes('ux')) {
    return 'Design';
  }
  if (words.includes('test') || words.includes('qa') || words.includes('verify')) {
    return 'Testing';
  }
  if (words.includes('document') || words.includes('wiki') || words.includes('guide')) {
    return 'Documentation';
  }
  if (words.includes('deploy') || words.includes('release') || words.includes('publish')) {
    return 'Deployment';
  }
  if (words.includes('fix') || words.includes('bug') || words.includes('issue')) {
    return 'Bug Fix';
  }
  if (words.includes('research') || words.includes('investigate') || words.includes('analyze')) {
    return 'Research';
  }
  if (words.includes('setup') || words.includes('configure') || words.includes('install')) {
    return 'Setup';
  }
  
  return 'Development';
}

/**
 * Generate a project timeline based on tasks
 */
export function generateProjectTimeline(
  tasks: Array<{ id: string; title: string; estimatedHours?: number; dependencies: string[] }>,
  startDate: Date = new Date()
): ProjectTimeline {
  const hoursPerDay = 6; // Assume 6 productive hours per day
  
  // Group tasks into phases
  const phases = [
    {
      name: 'Planning & Research',
      duration: 0,
      tasks: tasks.filter(t => detectTaskType(t.title) === 'Research').map(t => t.id),
      dependencies: []
    },
    {
      name: 'Design & Architecture',
      duration: 0,
      tasks: tasks.filter(t => detectTaskType(t.title) === 'Design').map(t => t.id),
      dependencies: []
    },
    {
      name: 'Development',
      duration: 0,
      tasks: tasks.filter(t => detectTaskType(t.title) === 'Development').map(t => t.id),
      dependencies: []
    },
    {
      name: 'Testing & QA',
      duration: 0,
      tasks: tasks.filter(t => detectTaskType(t.title) === 'Testing').map(t => t.id),
      dependencies: []
    },
    {
      name: 'Deployment',
      duration: 0,
      tasks: tasks.filter(t => detectTaskType(t.title) === 'Deployment').map(t => t.id),
      dependencies: []
    }
  ];

  // Calculate phase durations
  phases.forEach(phase => {
    const phaseTasks = tasks.filter(t => phase.tasks.includes(t.id));
    const totalHours = phaseTasks.reduce((sum, task) => sum + (task.estimatedHours || 4), 0);
    phase.duration = Math.ceil(totalHours / hoursPerDay);
  });

  const totalDuration = phases.reduce((sum, phase) => sum + phase.duration, 0);

  // Generate milestones
  const milestones = [
    {
      name: 'Project Kickoff',
      date: startDate.toISOString().split('T')[0],
      criteria: ['Team assembled', 'Requirements clarified', 'Initial planning complete']
    },
    {
      name: 'Design Complete',
      date: new Date(startDate.getTime() + (phases[0].duration + phases[1].duration) * 24 * 60 * 60 * 1000)
        .toISOString().split('T')[0],
      criteria: ['All designs approved', 'Technical architecture documented', 'Development ready to start']
    },
    {
      name: 'Development Complete',
      date: new Date(startDate.getTime() + (phases.slice(0, 3).reduce((sum, p) => sum + p.duration, 0)) * 24 * 60 * 60 * 1000)
        .toISOString().split('T')[0],
      criteria: ['All features implemented', 'Code review complete', 'Ready for testing']
    },
    {
      name: 'Project Complete',
      date: new Date(startDate.getTime() + totalDuration * 24 * 60 * 60 * 1000)
        .toISOString().split('T')[0],
      criteria: ['All tests passing', 'Documentation complete', 'Deployed to production']
    }
  ];

  // Simple critical path calculation (longest chain of dependencies)
  const criticalPath = findCriticalPath(tasks);

  return {
    totalDuration,
    phases: phases.filter(p => p.duration > 0),
    criticalPath,
    milestones
  };
}

/**
 * Find the critical path through tasks (simplified version)
 */
function findCriticalPath(tasks: Array<{ id: string; dependencies: string[]; estimatedHours?: number }>): string[] {
  // This is a simplified critical path calculation
  // In a real implementation, you'd use proper CPM algorithms
  
  const visited = new Set<string>();
  const path: string[] = [];
  
  // Find the task with the most dependencies as starting point
  const startTask = tasks.reduce((max, task) => 
    task.dependencies.length > max.dependencies.length ? task : max
  );
  
  function traverse(taskId: string): number {
    if (visited.has(taskId)) return 0;
    visited.add(taskId);
    
    const task = tasks.find(t => t.id === taskId);
    if (!task) return 0;
    
    path.push(taskId);
    
    const dependentTasks = tasks.filter(t => t.dependencies.includes(taskId));
    const maxPath = Math.max(...dependentTasks.map(t => traverse(t.id)), 0);
    
    return (task.estimatedHours || 4) + maxPath;
  }
  
  traverse(startTask.id);
  return path;
}

/**
 * Analyze project risks
 */
export interface RiskAnalysis {
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  risks: {
    category: string;
    description: string;
    impact: 'low' | 'medium' | 'high';
    probability: 'low' | 'medium' | 'high';
    mitigation: string;
  }[];
  recommendations: string[];
}

export function analyzeProjectRisks(
  tasks: Array<{ title: string; description: string; estimatedHours?: number; dependencies: string[] }>,
  timeline: ProjectTimeline
): RiskAnalysis {
  const risks: RiskAnalysis['risks'] = [];
  const recommendations: string[] = [];
  
  // Analyze timeline risks
  if (timeline.totalDuration > 90) {
    risks.push({
      category: 'Timeline',
      description: 'Project duration exceeds 3 months',
      impact: 'high',
      probability: 'medium',
      mitigation: 'Consider breaking into smaller phases or adding resources'
    });
  }
  
  // Analyze dependency risks
  const avgDependencies = tasks.reduce((sum, t) => sum + t.dependencies.length, 0) / tasks.length;
  if (avgDependencies > 2) {
    risks.push({
      category: 'Dependencies',
      description: 'High number of task dependencies',
      impact: 'medium',
      probability: 'high',
      mitigation: 'Review dependencies and consider parallel execution where possible'
    });
  }
  
  // Analyze estimation risks
  const tasksWithoutEstimates = tasks.filter(t => !t.estimatedHours).length;
  if (tasksWithoutEstimates > tasks.length * 0.3) {
    risks.push({
      category: 'Estimation',
      description: 'Many tasks lack time estimates',
      impact: 'medium',
      probability: 'high',
      mitigation: 'Complete detailed estimation for all tasks'
    });
  }
  
  // Generate recommendations
  if (risks.length === 0) {
    recommendations.push('Project appears well-planned with manageable risks');
  } else {
    recommendations.push('Consider implementing risk mitigation strategies');
    recommendations.push('Schedule regular risk assessment reviews');
    if (risks.some(r => r.impact === 'high')) {
      recommendations.push('High-impact risks detected - consider additional contingency planning');
    }
  }
  
  // Calculate overall risk level
  const highRisks = risks.filter(r => r.impact === 'high').length;
  const mediumRisks = risks.filter(r => r.impact === 'medium').length;
  
  let riskLevel: RiskAnalysis['riskLevel'] = 'low';
  if (highRisks >= 2) riskLevel = 'critical';
  else if (highRisks >= 1) riskLevel = 'high';
  else if (mediumRisks >= 2) riskLevel = 'medium';
  
  return {
    riskLevel,
    risks,
    recommendations
  };
}