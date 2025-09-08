import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TodoItem from './TodoItem';
import { ClientTodo } from '../types/Todo';
import styles from '../styles/components/TodoList.module.css';

interface TodoListProps {
  todos: ClientTodo[];
  currentDate: Date;
  slideDirection: 'left' | 'right';
  selectedIndex?: number;
  tagInputMode?: boolean;
  onToggle: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onAddTag: (todoId: string, tag: string) => Promise<void>;
  onRemoveTag: (todoId: string, tag: string) => Promise<void>;
  onTagInputComplete?: () => void;
}

const TodoList: React.FC<TodoListProps> = ({
  todos,
  currentDate,
  slideDirection,
  selectedIndex = -1,
  tagInputMode = false,
  onToggle,
  onDelete,
  onAddTag,
  onRemoveTag,
  onTagInputComplete
}) => {
  const formatDateKey = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  // 슬라이드 방향에 따른 애니메이션 설정
  const slideVariants = {
    initial: {
      opacity: 0,
      x: slideDirection === 'left' ? 50 : -50
    },
    animate: {
      opacity: 1,
      x: 0
    },
    exit: {
      opacity: 0,
      x: slideDirection === 'left' ? -50 : 50
    }
  };

  if (todos.length === 0) {
    return (
      <motion.div
        key={formatDateKey(currentDate)}
        initial={slideVariants.initial}
        animate={slideVariants.animate}
        exit={slideVariants.exit}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className={styles.emptyState}
      >
        <div className={styles.emptyIcon}>
          <svg className={styles.emptyIconSvg} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" strokeWidth={1.5} />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 14s1.5 2 4 2 4-2 4-2" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 9h.01" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 9h.01" />
          </svg>
        </div>
        <p className={styles.emptyTitle}>아직 할 일이 없습니다</p>
        <p className={styles.emptySubtitle}>아래 + 버튼으로 새로운 할 일을 추가해보세요</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      key={formatDateKey(currentDate)}
      initial={slideVariants.initial}
      animate={slideVariants.animate}
      exit={slideVariants.exit}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className={styles.container}
      role="list"
      aria-label="할 일 목록"
    >
      <AnimatePresence>
        {todos.map((todo, index) => (
          <motion.div
            key={todo.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className={styles.todoItem}
          >
            <TodoItem
              todo={todo}
              isSelected={selectedIndex === index}
              tagInputMode={tagInputMode && selectedIndex === index}
              onToggle={onToggle}
              onDelete={onDelete}
              onAddTag={onAddTag}
              onRemoveTag={onRemoveTag}
              onTagInputComplete={onTagInputComplete}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
};

export default TodoList;