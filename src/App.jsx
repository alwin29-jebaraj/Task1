/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Search, Calendar, Sparkles, AlertCircle, RefreshCw, X, Zap } from 'lucide-react';
import TaskItem from './components/TaskItem.jsx';

const LOCAL_STORAGE_KEY = 'todo-app-tasks-state';

const INITIAL_WELCOME_TASKS = [
  {
    id: 'welcome-1',
    text: 'Welcome to your Daily Focus list! Add a task above to get started 📝',
    completed: false,
    createdAt: new Date(Date.now() - 300000).toISOString(),
  },
  {
    id: 'welcome-2',
    text: 'Try clicking the square checkbox to complete this task ✔',
    completed: false,
    createdAt: new Date(Date.now() - 150000).toISOString(),
  },
  {
    id: 'welcome-3',
    text: 'This is a completed task. You can see when you finished it! 🎉',
    completed: true,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    completedAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputError, setInputError] = useState('');

  // 1. Initial State Load from LocalStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setTasks(parsed);
          return;
        }
      }
      setTasks(INITIAL_WELCOME_TASKS);
    } catch (e) {
      console.error('Failed to load tasks from localStorage', e);
      setTasks(INITIAL_WELCOME_TASKS);
    }
  }, []);

  // 2. Persist State changes to LocalStorage
  useEffect(() => {
    if (tasks.length > 0 || localStorage.getItem(LOCAL_STORAGE_KEY)) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
    }
  }, [tasks]);

  // Today's formatted date string
  const todayDateString = useMemo(() => {
    const options = {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    };
    return new Date().toLocaleDateString('en-US', options);
  }, []);

  // 3. Handlers
  const handleAddTask = (e) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    
    if (!trimmed) {
      setInputError('Task description cannot be empty.');
      return;
    }
    
    if (trimmed.length > 100) {
      setInputError('Task description must be 100 characters or less.');
      return;
    }

    const newTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      text: trimmed,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setNewTaskText('');
    setInputError('');
  };

  const handleToggleComplete = (id) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === id) {
          const completed = !task.completed;
          return {
            ...task,
            completed,
            completedAt: completed ? new Date().toISOString() : undefined,
          };
        }
        return task;
      })
    );
  };

  const handleEditTask = (id, newText) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === id) {
          return { ...task, text: newText };
        }
        return task;
      })
    );
  };

  const handleDeleteTask = (id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const handleResetToWelcome = () => {
    if (window.confirm('Reset the list back to default instructions? This will delete custom tasks.')) {
      setTasks(INITIAL_WELCOME_TASKS);
      setSearchQuery('');
    }
  };

  const handleClearCompleted = () => {
    if (window.confirm('Are you sure you want to delete all completed tasks permanently?')) {
      setTasks((prev) => prev.filter((task) => !task.completed));
    }
  };

  // 4. Computed State
  const filteredTasks = useMemo(() => {
    if (!searchQuery.trim()) return tasks;
    const query = searchQuery.toLowerCase().trim();
    return tasks.filter((t) => t.text.toLowerCase().includes(query));
  }, [tasks, searchQuery]);

  const pendingTasks = useMemo(() => {
    return filteredTasks.filter((t) => !t.completed);
  }, [filteredTasks]);

  const completedTasks = useMemo(() => {
    return filteredTasks
      .filter((t) => t.completed)
      .sort((a, b) => {
        const timeA = a.completedAt ? new Date(a.completedAt).getTime() : 0;
        const timeB = b.completedAt ? new Date(b.completedAt).getTime() : 0;
        return timeB - timeA;
      });
  }, [filteredTasks]);

  const totalPendingCount = useMemo(() => tasks.filter((t) => !t.completed).length, [tasks]);
  const totalCompletedCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);
  const totalCount = tasks.length;

  const productivityScore = useMemo(() => {
    if (totalCount === 0) return 0;
    return Math.round((totalCompletedCount / totalCount) * 100);
  }, [totalCompletedCount, totalCount]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans antialiased selection:bg-[#CBFF00] selection:text-black">
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        
        {/* Header Section */}
        <header id="app-header" className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8 border-b-4 border-black pb-6">
          <div>
            <h1 id="app-title" className="text-4xl md:text-5xl font-black tracking-tight text-black leading-none uppercase italic">
              FOCUS.FLOW
            </h1>
            <p id="app-subtitle" className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">
              Daily Productivity Management
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <button
              id="reset-welcome-btn"
              onClick={handleResetToWelcome}
              title="Reset tasks to welcome guides"
              className="bg-white hover:bg-slate-50 border-2 border-black text-xs font-black uppercase tracking-wider px-3 py-2 transition-all cursor-pointer shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 inline mr-1" />
              Reset Guide
            </button>
            <div id="app-date" className="bg-black text-white px-4 py-2 text-xs md:text-sm font-black border-2 border-black tracking-wider uppercase shrink-0">
              {todayDateString}
            </div>
          </div>
        </header>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-12 gap-6 items-start">
          
          {/* Tile 1: Input Area (Spans 8 cols on desktop) */}
          <section id="add-task-section" className="col-span-12 lg:col-span-8 bg-white border-4 border-black p-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] relative">
            <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-4">
              <div className="flex-grow bg-slate-50 border-2 border-slate-200 focus-within:border-black transition-colors px-4 py-3 flex items-center gap-3">
                <input
                  id="new-task-input"
                  type="text"
                  placeholder="Enter your next big task..."
                  value={newTaskText}
                  onChange={(e) => {
                    setNewTaskText(e.target.value);
                    if (inputError) setInputError('');
                  }}
                  className="w-full bg-transparent border-none font-bold text-base md:text-lg text-slate-900 placeholder-slate-400 focus:outline-none"
                  maxLength={100}
                />
              </div>
              <button
                id="add-task-submit-btn"
                type="submit"
                className="bg-[#CBFF00] hover:bg-black hover:text-[#CBFF00] text-black border-2 border-black px-8 py-3 font-black uppercase text-sm tracking-wider transition-all cursor-pointer active:translate-x-0.5 active:translate-y-0.5 shrink-0"
              >
                Add Task
              </button>
            </form>

            {/* Input Validation Error */}
            <AnimatePresence>
              {inputError && (
                <motion.div
                  id="input-error-msg"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute left-5 bottom-1 flex items-center gap-1.5 text-red-600 text-[11px] font-mono font-bold"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  {inputError}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Tile 2: Productivity Score (Spans 4 cols on desktop) */}
          <section id="stats-card" className="col-span-12 lg:col-span-4 bg-[#CBFF00] border-4 border-black p-6 flex flex-col justify-between shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] min-h-[120px] lg:min-h-[126px]">
            <div className="flex justify-between items-start">
              <p className="text-xs font-black uppercase tracking-widest text-black/60">Productivity Score</p>
              <Zap className="w-4 h-4 text-black" />
            </div>
            <div className="flex items-end gap-2 mt-4">
              <span className="text-5xl md:text-6xl font-black leading-none tracking-tighter">
                {productivityScore}%
              </span>
              <span className="text-xs font-extrabold pb-1 uppercase tracking-tight text-slate-900">
                completed today
              </span>
            </div>
            <div className="w-full bg-black/10 h-3 mt-4 border-2 border-black rounded-none overflow-hidden">
              <div 
                className="bg-black h-full transition-all duration-500 ease-out" 
                style={{ width: `${productivityScore}%` }}
              />
            </div>
          </section>

          {/* Filter Bar Row (Full width strip) */}
          <section id="search-ribbon" className="col-span-12 bg-white border-4 border-black px-6 py-4 flex flex-col md:flex-row gap-4 justify-between items-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center gap-2 text-slate-700 text-xs font-mono font-bold uppercase">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>
                {totalPendingCount === 0 
                  ? 'All tasks accomplished!' 
                  : `${totalPendingCount} pending items remaining`}
              </span>
            </div>

            {/* Neo-brutalist Search */}
            <div className="relative w-full md:w-72">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Search className="h-4 w-4 text-black" />
              </span>
              <input
                id="search-tasks-input"
                type="text"
                placeholder="Search agenda tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border-2 border-black font-bold outline-none focus:bg-white text-slate-900 placeholder-slate-400 transition-all rounded-none"
              />
              {searchQuery && (
                <button
                  id="clear-search-btn"
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-black hover:text-red-600 transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              )}
            </div>
          </section>

          {/* Tile 3: Pending Tasks (Spans 8 cols) */}
          <section id="pending-list-container" className="col-span-12 lg:col-span-8 bg-white border-4 border-black flex flex-col shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="p-4 border-b-4 border-black flex justify-between items-center bg-white">
              <h2 className="font-black text-xl uppercase italic underline decoration-4 decoration-[#CBFF00] tracking-tight">
                Pending Tasks
              </h2>
              <span id="pending-count-badge" className="bg-black text-white px-3 py-1 text-xs font-bold rounded-none uppercase">
                {pendingTasks.length} pending
              </span>
            </div>

            <div className="p-5 space-y-4 min-h-[180px]">
              <AnimatePresence mode="popLayout">
                {pendingTasks.length > 0 ? (
                  pendingTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggleComplete={handleToggleComplete}
                      onEdit={handleEditTask}
                      onDelete={handleDeleteTask}
                    />
                  ))
                ) : (
                  <motion.div
                    id="pending-empty-state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-300 text-center h-[200px] select-none bg-slate-50"
                  >
                    <p className="font-bold text-slate-500 uppercase text-sm tracking-wide">
                      {searchQuery 
                        ? 'No match for search filter' 
                        : 'Congratulations! No pending tasks.'}
                    </p>
                    {!searchQuery && (
                      <p className="text-xs text-slate-400 mt-2 max-w-sm">
                        You have finished everything. Feel free to type a new goal above and press Enter.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* Tile 4: Completed Tasks (Spans 4 cols, Dark Mode styling) */}
          <section id="completed-list-container" className="col-span-12 lg:col-span-4 bg-black text-white border-4 border-black flex flex-col shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-black">
              <h2 className="font-black text-lg uppercase italic text-[#CBFF00] tracking-tight">
                Completed
              </h2>
              <span id="completed-count-badge" className="bg-[#CBFF00] text-black px-3 py-1 text-xs font-bold rounded-none uppercase">
                {completedTasks.length} done
              </span>
            </div>

            <div className="p-4 space-y-3 flex-grow min-h-[180px]">
              <AnimatePresence mode="popLayout">
                {completedTasks.length > 0 ? (
                  completedTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggleComplete={handleToggleComplete}
                      onEdit={handleEditTask}
                      onDelete={handleDeleteTask}
                    />
                  ))
                ) : (
                  <motion.div
                    id="completed-empty-state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-zinc-800 text-center h-[200px] select-none bg-zinc-950/40"
                  >
                    <p className="font-bold text-zinc-500 uppercase text-xs tracking-wider">
                      No accomplished history
                    </p>
                    {!searchQuery && (
                      <p className="text-[11px] text-zinc-600 mt-2 max-w-[200px]">
                        Mark pending tasks completed above to see them in this list.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {totalCompletedCount > 0 && (
              <div className="p-4 border-t border-zinc-900 bg-zinc-950">
                <button
                  id="clear-completed-btn"
                  onClick={handleClearCompleted}
                  className="w-full py-2 border-2 border-[#CBFF00] text-[#CBFF00] hover:bg-[#CBFF00] hover:text-black font-black uppercase text-xs tracking-wider transition-all cursor-pointer rounded-none active:translate-x-0.5 active:translate-y-0.5"
                >
                  Clear History
                </button>
              </div>
            )}
          </section>

        </div>

        {/* Footer Info */}
        <footer className="mt-12 flex flex-col sm:flex-row justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest gap-2">
          <div>DAILY AGENT V1.0 // FOCUS.FLOW</div>
          <div className="flex gap-4">
            <span>Local Storage: Active</span>
            <span>Interactive: Enable</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
