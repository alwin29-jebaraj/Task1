/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Check, Edit3, Trash2, Save, X, Clock, CheckCircle2 } from 'lucide-react';
import { formatTaskDate } from '../utils.js';

export default function TaskItem({ task, onToggleComplete, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const inputRef = useRef(null);

  // Auto-focus the input field when entering edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    const trimmed = editText.trim();
    if (trimmed) {
      onEdit(task.id, trimmed);
      setIsEditing(false);
    } else {
      setEditText(task.text);
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditText(task.text);
      setIsEditing(false);
    }
  };

  if (task.completed) {
    // Completed Task Styling - tailored for the dark Completed List container
    return (
      <motion.div
        id={`task-card-${task.id}`}
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="flex items-center gap-3 p-3.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all rounded-none group/completed"
      >
        {/* Toggle complete button (Undo Checkbox) */}
        <button
          id={`task-toggle-${task.id}`}
          onClick={() => onToggleComplete(task.id)}
          aria-label="Mark task as pending"
          className="w-5 h-5 border-2 border-[#CBFF00] bg-[#CBFF00] text-black shrink-0 cursor-pointer flex items-center justify-center rounded-none"
        >
          <Check className="w-3.5 h-3.5 stroke-[3.5]" />
        </button>

        <div className="flex-1 min-w-0 border-l border-[#CBFF00]/40 pl-3">
          <p
            id={`task-text-${task.id}`}
            className="font-bold text-sm md:text-base text-zinc-300 line-through break-words select-none"
          >
            {task.text}
          </p>
          {task.completedAt && (
            <span className="text-[9px] font-mono uppercase text-zinc-500 block mt-1">
              Finished: {formatTaskDate(task.completedAt)}
            </span>
          )}
        </div>

        {/* Delete action */}
        <button
          id={`task-delete-${task.id}`}
          onClick={() => onDelete(task.id)}
          title="Delete task"
          className="p-1.5 hover:bg-red-900/40 text-zinc-500 hover:text-red-400 border border-transparent hover:border-red-900/60 rounded-none transition-colors shrink-0 cursor-pointer opacity-80 md:opacity-0 group-hover/completed:opacity-100 focus:opacity-100"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </motion.div>
    );
  }

  // Pending Task Styling - Neo-brutalist with thick black border and flat offset shadow
  return (
    <motion.div
      id={`task-card-${task.id}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex items-center gap-4 bg-slate-50 hover:bg-white p-4 border-2 border-black rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all group/pending"
    >
      {/* Complete Button */}
      <button
        id={`task-toggle-${task.id}`}
        onClick={() => onToggleComplete(task.id)}
        aria-label="Mark task as completed"
        className="w-6 h-6 border-2 border-black bg-white hover:bg-[#CBFF00] shrink-0 cursor-pointer flex items-center justify-center transition-colors rounded-none"
      />

      {/* Content Area */}
      <div className="flex-grow min-w-0">
        {isEditing ? (
          <div className="flex items-center gap-2">
            <input
              id={`task-input-field-${task.id}`}
              ref={inputRef}
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full text-base font-bold bg-white border-2 border-black px-2 py-1 outline-none focus:bg-amber-50/20 text-slate-900 rounded-none"
              maxLength={100}
            />
          </div>
        ) : (
          <p
            id={`task-text-${task.id}`}
            className="font-bold text-base md:text-lg text-slate-900 break-words select-none leading-snug"
          >
            {task.text}
          </p>
        )}
        <span className="text-[10px] text-slate-400 font-mono uppercase mt-1 block">
          Created: {formatTaskDate(task.createdAt)}
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        {isEditing ? (
          <>
            <button
              id={`task-save-${task.id}`}
              onClick={handleSave}
              title="Save changes"
              className="p-1.5 bg-[#CBFF00] border-2 border-black hover:bg-black hover:text-[#CBFF00] text-black font-black text-xs uppercase tracking-wider rounded-none transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
            </button>
            <button
              id={`task-cancel-${task.id}`}
              onClick={() => {
                setEditText(task.text);
                setIsEditing(false);
              }}
              title="Cancel"
              className="p-1.5 bg-white border-2 border-black hover:bg-slate-100 text-black font-bold text-xs rounded-none transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </>
        ) : (
          <>
            <button
              id={`task-edit-${task.id}`}
              onClick={() => setIsEditing(true)}
              title="Edit task"
              className="p-2 hover:bg-blue-50 hover:text-blue-600 border border-transparent hover:border-blue-400 transition-colors cursor-pointer rounded-none md:opacity-0 group-hover/pending:opacity-100 focus:opacity-100"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              id={`task-delete-${task.id}`}
              onClick={() => onDelete(task.id)}
              title="Delete task"
              className="p-2 hover:bg-red-50 hover:text-red-600 border border-transparent hover:border-red-400 transition-colors cursor-pointer rounded-none md:opacity-0 group-hover/pending:opacity-100 focus:opacity-100"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}
