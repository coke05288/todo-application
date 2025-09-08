import { useEffect, useCallback } from 'react';
import { useTodoContext } from '../contexts/TodoContext';

export const useKeyboardControl = () => {
  const {
    todos,
    keyboardState,
    setKeyboardState,
    toggleTodo
  } = useTodoContext();

  const handleIdleState = useCallback((event: KeyboardEvent) => {
    switch (event.key) {
      case 'Enter':
        // 실시간으로 canAddMore 상태를 확인
        if (todos.length < 5) {  // MAX_TODOS = 5
          setKeyboardState(prev => ({ 
            ...prev, 
            appState: 'input', 
            isFloatingButtonExpanded: true 
          }));
        }
        break;
      case 'ArrowUp':
      case 'ArrowDown':
        if (todos.length > 0) {
          const initialIndex = event.key === 'ArrowDown' ? 0 : todos.length - 1;
          setKeyboardState(prev => ({
            ...prev,
            appState: 'selection',
            selectedTodoIndex: initialIndex
          }));
        }
        event.preventDefault();
        break;
    }
  }, [todos.length, setKeyboardState]);

  const handleInputState = useCallback((event: KeyboardEvent) => {
    switch (event.key) {
      case 'Escape':
        setKeyboardState(prev => ({ 
          ...prev, 
          appState: 'idle', 
          isFloatingButtonExpanded: false 
        }));
        break;
    }
  }, [setKeyboardState]);

  const handleSelectionState = useCallback((event: KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowUp':
        setKeyboardState(prev => ({
          ...prev,
          selectedTodoIndex: Math.max(0, prev.selectedTodoIndex - 1)
        }));
        event.preventDefault();
        break;
      case 'ArrowDown':
        setKeyboardState(prev => ({
          ...prev,
          selectedTodoIndex: Math.min(todos.length - 1, prev.selectedTodoIndex + 1)
        }));
        event.preventDefault();
        break;
      case 'Enter':
        setKeyboardState(prev => {
          if (prev.selectedTodoIndex >= 0 && prev.selectedTodoIndex < todos.length) {
            toggleTodo(todos[prev.selectedTodoIndex].id);
          }
          return prev;
        });
        break;
      case 'Tab':
        setKeyboardState(prev => ({ ...prev, appState: 'tag-input' }));
        event.preventDefault();
        break;
      case 'Escape':
        setKeyboardState(prev => ({ 
          ...prev, 
          appState: 'idle', 
          selectedTodoIndex: -1 
        }));
        break;
    }
  }, [todos, toggleTodo, setKeyboardState]);

  const handleTagInputState = useCallback((event: KeyboardEvent) => {
    switch (event.key) {
      case 'Tab':
        // 태그 입력 상태에서 tab을 다시 누르면 태그 입력 모드를 종료
        setKeyboardState(prev => ({ ...prev, appState: 'selection' }));
        event.preventDefault();
        break;
      case 'Escape':
        setKeyboardState(prev => ({ ...prev, appState: 'selection' }));
        break;
    }
  }, [setKeyboardState]);

  // 전역 키보드 이벤트 핸들러
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // FloatingButton이나 TodoItem의 input에서 키보드 이벤트가 발생했을 때는 무시
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      switch (keyboardState.appState) {
        case 'idle':
          handleIdleState(event);
          break;
        case 'input':
          handleInputState(event);
          break;
        case 'selection':
          handleSelectionState(event);
          break;
        case 'tag-input':
          handleTagInputState(event);
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [keyboardState.appState, handleIdleState, handleInputState, handleSelectionState, handleTagInputState, todos.length]);

  return {};
};
