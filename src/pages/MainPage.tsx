import React from 'react';
import { AnimatePresence } from 'framer-motion';
import DateHeader from '../components/DateHeader';
import TodoList from '../components/TodoList';
import FloatingButton from '../components/FloatingButton';
import AlertMessage from '../components/AlertMessage';
import { useTodoContext } from '../contexts/TodoContext';
import { useAuth } from '../contexts/AuthContext';
import { useKeyboardControl } from '../hooks/useKeyboardControl';
import styles from '../styles/layouts/MainPage.module.css';

const MainPage: React.FC = () => {
  const { loading: authLoading } = useAuth();
  const {
    todos,
    currentDate,
    slideDirection,
    addTodo,
    toggleTodo,
    deleteTodo,
    addTag,
    removeTag,
    goToPreviousDay,
    goToNextDay,
    canAddMore,
    maxReached,
    loading: todoLoading,
    error,
    keyboardState,
    setKeyboardState
  } = useTodoContext();

  useKeyboardControl();

  // Auth 로딩이나 Todo 로딩 중이면 로딩 표시
  const isLoading = authLoading || todoLoading;

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <DateHeader
          currentDate={currentDate}
          onPrevious={goToPreviousDay}
          onNext={goToNextDay}
        />

        <main className={styles.main}>
          {isLoading ? (
            <div className={styles.loadingMessage}>
              할 일을 불러오는 중...
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <TodoList
                key={currentDate.toISOString().split('T')[0]}
                todos={todos}
                currentDate={currentDate}
                slideDirection={slideDirection}
                selectedIndex={keyboardState.selectedTodoIndex}
                tagInputMode={keyboardState.appState === 'tag-input'}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onAddTag={addTag}
                onRemoveTag={removeTag}
                onTagInputComplete={() => setKeyboardState(prev => ({ ...prev, appState: 'selection' }))}
              />
            </AnimatePresence>
          )}
        </main>

        <AlertMessage
          message="할 일은 최대 5개까지만 입력 가능합니다."
          isVisible={maxReached}
        />
        
        {error && (
          <AlertMessage
            message={error}
            isVisible={true}
          />
        )}

        <FloatingButton
          onAddTodo={addTodo}
          disabled={!canAddMore}
          maxReached={maxReached}
          keyboardControlled={keyboardState.appState === 'input'}
          onKeyboardModeChange={(isInInputMode) => {
            if (!isInInputMode) {
              setKeyboardState(prev => ({ ...prev, appState: 'idle' }));
            }
          }}
        />
      </div>
    </div>
  );
};

export default MainPage;
