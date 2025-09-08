import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ClientTodo } from '../types/Todo';
import { TodoService } from '../services/todoService';
import { useAuth } from './AuthContext';

const MAX_TODOS = 5;

const formatDateKey = (date: Date): string => {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD 형식
};

interface TodoContextType {
  // Todo 관련 상태
  todos: ClientTodo[];
  currentDate: Date;
  slideDirection: 'left' | 'right';
  canAddMore: boolean;
  maxReached: boolean;
  loading: boolean;
  error: string | null;
  
  // Todo 액션
  addTodo: (text: string) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  addTag: (todoId: string, tag: string) => Promise<void>;
  removeTag: (todoId: string, tag: string) => Promise<void>;
  goToPreviousDay: () => void;
  goToNextDay: () => void;
  
  // 키보드 상태
  keyboardState: KeyboardState;
  setKeyboardState: React.Dispatch<React.SetStateAction<KeyboardState>>;
}

export type AppState = 'idle' | 'input' | 'selection' | 'tag-input';

export interface KeyboardState {
  appState: AppState;
  selectedTodoIndex: number;
  isFloatingButtonExpanded: boolean;
}

const TodoContext = createContext<TodoContextType | undefined>(undefined);

interface TodoProviderProps {
  children: ReactNode;
}

export const TodoProvider: React.FC<TodoProviderProps> = ({ children }) => {
  const { user, loading: authLoading, profileLoaded } = useAuth();
  
  const [currentDate, setCurrentDate] = useState<Date>(() => {
    // 시간 정보를 제거하여 순수한 날짜만 사용
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });
  
  const [todosByDate, setTodosByDate] = useState<Record<string, ClientTodo[]>>({});
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right');
  const [loading, setLoading] = useState(true); // 초기 로딩 상태를 true로 설정
  const [error, setError] = useState<string | null>(null);
  
  // 키보드 상태 관리
  const [keyboardState, setKeyboardState] = useState<KeyboardState>({
    appState: 'idle',
    selectedTodoIndex: -1,
    isFloatingButtonExpanded: false
  });

  const currentDateKey = formatDateKey(currentDate);
  const todos = todosByDate[currentDateKey] || [];

  // AuthContext 상태 변화에 따른 초기 로딩 상태 관리
  useEffect(() => {
    // AuthContext가 로딩 중이면 TodoContext도 로딩 상태 유지
    if (authLoading || !profileLoaded) {
      setLoading(true);
    }
  }, [authLoading, profileLoaded]);

  // AuthContext 완전히 로딩이 완료되면 투두 로드
  useEffect(() => {
    // AuthContext가 로딩 중이거나 프로필 로딩이 완료되지 않으면 대기
    if (authLoading || !profileLoaded) {
      return;
    }
    
    const loadTodos = async () => {
      try {
        setLoading(true);
        setError(null);
        
        if (!user?.id) {
          // 사용자가 로그인하지 않은 경우
          setTodosByDate({});
          setLoading(false);
          return;
        }
        
        const todos = await TodoService.getUserTodos(user.id);
        
        // 간단하게 현재 날짜에 모든 투두를 설정
        const dateKey = formatDateKey(currentDate);
        setTodosByDate({
          [dateKey]: todos
        });
      } catch (error) {
        console.error('Error loading todos:', error);
        setError('할 일을 불러오는데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };
    
    loadTodos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, profileLoaded, user?.id]); // profileLoaded도 의존성에 추가

  const addTodo = useCallback(async (text: string) => {
    if (!user?.id) return;
    if (todos.length >= MAX_TODOS) return;
    if (!text.trim()) return;

    try {
      setError(null);
      const newTodo = await TodoService.addTodo(text.trim(), user.id);

      setTodosByDate(prev => ({
        ...prev,
        [currentDateKey]: [...(prev[currentDateKey] || []), newTodo]
      }));
    } catch (error) {
      console.error('Error adding todo:', error);
      setError('할 일 추가에 실패했습니다.');
    }
  }, [user?.id, todos.length, currentDateKey]);

  const toggleTodo = useCallback(async (id: string) => {
    if (!user?.id) return;

    try {
      setError(null);
      const updatedTodo = await TodoService.toggleTodo(id);

      setTodosByDate(prev => ({
        ...prev,
        [currentDateKey]: (prev[currentDateKey] || []).map(todo =>
          todo.id === id ? updatedTodo : todo
        )
      }));
    } catch (error) {
      console.error('Error toggling todo:', error);
      setError('할 일 상태 변경에 실패했습니다.');
    }
  }, [user?.id, currentDateKey]);

  const deleteTodo = useCallback(async (id: string) => {
    if (!user?.id) return;

    try {
      setError(null);
      await TodoService.deleteTodo(id);

      setTodosByDate(prev => ({
        ...prev,
        [currentDateKey]: (prev[currentDateKey] || []).filter(todo => todo.id !== id)
      }));
    } catch (error) {
      console.error('Error deleting todo:', error);
      setError('할 일 삭제에 실패했습니다.');
    }
  }, [user?.id, currentDateKey]);

  const addTag = useCallback(async (todoId: string, tag: string) => {
    if (!user?.id) return;
    if (!tag.trim()) return;

    try {
      setError(null);
      const updatedTodo = await TodoService.addTag(todoId, tag.trim());

      setTodosByDate(prev => ({
        ...prev,
        [currentDateKey]: (prev[currentDateKey] || []).map(todo =>
          todo.id === todoId ? updatedTodo : todo
        )
      }));
    } catch (error) {
      console.error('Error adding tag:', error);
      setError('태그 추가에 실패했습니다.');
    }
  }, [user?.id, currentDateKey]);

  const removeTag = useCallback(async (todoId: string, tag: string) => {
    if (!user?.id) return;

    try {
      setError(null);
      const updatedTodo = await TodoService.removeTag(todoId);

      setTodosByDate(prev => ({
        ...prev,
        [currentDateKey]: (prev[currentDateKey] || []).map(todo =>
          todo.id === todoId ? updatedTodo : todo
        )
      }));
    } catch (error) {
      console.error('Error removing tag:', error);
      setError('태그 제거에 실패했습니다.');
    }
  }, [user?.id, currentDateKey]);

  const goToPreviousDay = useCallback(() => {
    // 이전 날짜로 이동 → 오른쪽으로 슬라이드 아웃
    flushSync(() => {
      setSlideDirection('right');
    });
    setCurrentDate(prevDate => {
      const prevDay = new Date(prevDate);
      prevDay.setDate(prevDay.getDate() - 1);
      prevDay.setHours(0, 0, 0, 0); // 시간 정보 제거
      return prevDay;
    });
  }, []);

  const goToNextDay = useCallback(() => {
    // 다음 날짜로 이동 → 왼쪽으로 슬라이드 아웃
    flushSync(() => {
      setSlideDirection('left');
    });
    setCurrentDate(prevDate => {
      const nextDay = new Date(prevDate);
      nextDay.setDate(nextDay.getDate() + 1);
      nextDay.setHours(0, 0, 0, 0); // 시간 정보 제거
      return nextDay;
    });
  }, []);

  const value: TodoContextType = {
    todos,
    currentDate,
    slideDirection,
    canAddMore: todos.length < MAX_TODOS,
    maxReached: todos.length >= MAX_TODOS,
    loading,
    error,
    addTodo,
    toggleTodo,
    deleteTodo,
    addTag,
    removeTag,
    goToPreviousDay,
    goToNextDay,
    keyboardState,
    setKeyboardState
  };

  return (
    <TodoContext.Provider value={value}>
      {children}
    </TodoContext.Provider>
  );
};

export const useTodoContext = () => {
  const context = useContext(TodoContext);
  if (context === undefined) {
    throw new Error('useTodoContext must be used within a TodoProvider');
  }
  return context;
};
