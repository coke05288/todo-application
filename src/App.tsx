import React from 'react';
import DateHeader from './components/DateHeader';
import TodoList from './components/TodoList';
import FloatingButton from './components/FloatingButton';
import { useTodos } from './hooks/useTodos';
import styles from './styles/layouts/App.module.css';

function App() {
  const {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo,
    addTag,
    removeTag,
    canAddMore,
    maxReached
  } = useTodos();

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <DateHeader />
        
        <main className={styles.main}>
          <TodoList
            todos={todos}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
            onAddTag={addTag}
            onRemoveTag={removeTag}
          />
        </main>

        <FloatingButton
          onAddTodo={addTodo}
          disabled={!canAddMore}
          maxReached={maxReached}
        />
      </div>
    </div>
  );
}

export default App;
