import React, { useState } from 'react';
import { aiService } from '../services/ai';
import './AITodoEnhancer.css';

interface AITodoEnhancerProps {
  todos: any[];
  onBreakdownReceived?: (breakdown: any) => void;
  onSuggestionsReceived?: (suggestions: any) => void;
  onProjectPlanReceived?: (plan: any) => void;
}

const AITodoEnhancer: React.FC<AITodoEnhancerProps> = ({
  todos,
  onBreakdownReceived,
  onSuggestionsReceived,
  onProjectPlanReceived
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState<string>('');
  const [selectedTodo, setSelectedTodo] = useState<any>(null);
  const [projectTitle, setProjectTitle] = useState('');
  const [showBreakdownModal, setShowBreakdownModal] = useState(false);
  const [showSuggestionsModal, setShowSuggestionsModal] = useState(false);
  const [showProjectPlanModal, setShowProjectPlanModal] = useState(false);

  // Check AI health on component mount
  React.useEffect(() => {
    checkAIHealth();
  }, []);

  const checkAIHealth = async () => {
    try {
      await aiService.checkHealth();
      setAiAvailable(true);
      setError('');
    } catch (err) {
      setAiAvailable(false);
      setError('AI features are currently unavailable');
    }
  };

  const handleBreakdownTodo = async (todo: any) => {
    if (!aiAvailable) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const breakdown = await aiService.breakdownTodo({
        title: todo.title,
        description: todo.description || '',
        priority: 'medium',
        estimatedHours: 2
      });
      
      onBreakdownReceived?.(breakdown);
      setShowBreakdownModal(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetSuggestions = async () => {
    if (!aiAvailable || todos.length === 0) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const suggestions = await aiService.getSuggestions(todos, projectTitle);
      onSuggestionsReceived?.(suggestions);
      setShowSuggestionsModal(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProjectPlan = async () => {
    if (!aiAvailable || todos.length === 0 || !projectTitle.trim()) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const plan = await aiService.createProjectPlan(todos, projectTitle);
      onProjectPlanReceived?.(plan);
      setShowProjectPlanModal(false);
      setProjectTitle('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (aiAvailable === null) {
    return (
      <div className="ai-enhancer loading">
        <div className="ai-status">Checking AI availability...</div>
      </div>
    );
  }

  if (!aiAvailable) {
    return (
      <div className="ai-enhancer unavailable">
        <div className="ai-status error">
          🤖 AI features are currently unavailable
        </div>
        <button onClick={checkAIHealth} className="retry-button">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="ai-enhancer">
      <div className="ai-status success">
        🤖 AI assistant is ready
      </div>
      
      <div className="ai-actions">
        <button 
          onClick={() => setShowBreakdownModal(true)}
          disabled={isLoading || todos.length === 0}
          className="ai-button breakdown"
        >
          {isLoading ? '⏳' : '🧠'} Smart Breakdown
        </button>

        <button 
          onClick={() => setShowSuggestionsModal(true)}
          disabled={isLoading || todos.length === 0}
          className="ai-button suggestions"
        >
          {isLoading ? '⏳' : '💡'} Get Suggestions
        </button>

        <button 
          onClick={() => setShowProjectPlanModal(true)}
          disabled={isLoading || todos.length === 0}
          className="ai-button project-plan"
        >
          {isLoading ? '⏳' : '📋'} Create Plan
        </button>
      </div>

      {error && (
        <div className="ai-error">
          ❌ {error}
        </div>
      )}

      {/* Breakdown Modal */}
      {showBreakdownModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Select Todo to Break Down</h3>
            <div className="todo-list">
              {todos.map((todo) => (
                <div 
                  key={todo.id} 
                  className="todo-item"
                  onClick={() => {
                    setSelectedTodo(todo);
                    handleBreakdownTodo(todo);
                  }}
                >
                  <strong>{todo.title}</strong>
                  {todo.description && <p>{todo.description}</p>}
                </div>
              ))}
            </div>
            <button onClick={() => setShowBreakdownModal(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Suggestions Modal */}
      {showSuggestionsModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Get AI Suggestions</h3>
            <p>Get AI-powered suggestions for improving your {todos.length} todos.</p>
            <input
              type="text"
              placeholder="Project title (optional)"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
            />
            <div className="modal-actions">
              <button onClick={handleGetSuggestions} disabled={isLoading}>
                {isLoading ? 'Getting suggestions...' : 'Get Suggestions'}
              </button>
              <button onClick={() => setShowSuggestionsModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Project Plan Modal */}
      {showProjectPlanModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Create Project Plan</h3>
            <p>Create a comprehensive project plan from your {todos.length} todos.</p>
            <input
              type="text"
              placeholder="Project title (required)"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              required
            />
            <div className="modal-actions">
              <button 
                onClick={handleCreateProjectPlan} 
                disabled={isLoading || !projectTitle.trim()}
              >
                {isLoading ? 'Creating plan...' : 'Create Plan'}
              </button>
              <button onClick={() => setShowProjectPlanModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AITodoEnhancer;