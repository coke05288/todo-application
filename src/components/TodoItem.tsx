import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Todo } from '../types/Todo';
import styles from '../styles/components/TodoItem.module.css';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddTag: (todoId: string, tag: string) => void;
  onRemoveTag: (todoId: string, tag: string) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onToggle,
  onDelete,
  onAddTag,
  onRemoveTag
}) => {
  const [tagInput, setTagInput] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);

  const handleTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tagInput.trim()) {
      onAddTag(todo.id, tagInput.trim());
      setTagInput('');
      setShowTagInput(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleTagSubmit(e);
    } else if (e.key === 'Escape') {
      setTagInput('');
      setShowTagInput(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`${styles.container} ${
        todo.completed ? styles.containerCompleted : styles.containerDefault
      }`}
      role="listitem"
    >
      <div className={styles.content}>
        <div className={styles.leftSection}>
          <button
            onClick={() => onToggle(todo.id)}
            className={`${styles.checkbox} ${
              todo.completed ? styles.checkboxCompleted : styles.checkboxDefault
            }`}
            aria-label={todo.completed ? '완료된 할 일' : '미완료된 할 일'}
          >
            {todo.completed && (
              <svg className={styles.checkIcon} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </button>
          
          <span 
            className={`${styles.text} ${
              todo.completed ? styles.textCompleted : ''
            }`}
          >
            {todo.text}
          </span>
        </div>

        <div className={styles.actions}>
          <button
            onClick={() => setShowTagInput(!showTagInput)}
            className={styles.tagButton}
            aria-label="태그 추가"
          >
            +태그
          </button>
          
          <button
            onClick={() => onDelete(todo.id)}
            className={styles.deleteButton}
            aria-label="할 일 삭제"
          >
            ×
          </button>
        </div>
      </div>

      {todo.tags.length > 0 && (
        <div className={styles.tagsContainer}>
          {todo.tags.map((tag, index) => (
            <span
              key={index}
              className={styles.tag}
            >
              {tag}
              <button
                onClick={() => onRemoveTag(todo.id, tag)}
                className={styles.tagRemove}
                aria-label={`${tag} 태그 제거`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {showTagInput && (
        <motion.form
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          onSubmit={handleTagSubmit}
          className={styles.tagInputForm}
        >
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (!tagInput.trim()) {
                setShowTagInput(false);
              }
            }}
            placeholder="태그 입력 후 Enter"
            className={styles.tagInput}
            autoFocus
          />
        </motion.form>
      )}
    </motion.div>
  );
};

export default TodoItem;