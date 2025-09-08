import { useState, useEffect, useCallback } from 'react';
import { ClientTodo } from '../types/Todo';

const MAX_TODOS = 5;

const formatDateKey = (date: Date): string => {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD 형식
};

export const useTodos = () => {
  const [currentDate, setCurrentDate] = useState<Date>(() => {
    // 시간 정보를 제거하여 순수한 날짜만 사용
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });
  const [todosByDate, setTodosByDate] = useState<Record<string, ClientTodo[]>>({});
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right');

  const currentDateKey = formatDateKey(currentDate);
  const todos = todosByDate[currentDateKey] || [];

  useEffect(() => {
    const savedTodos = localStorage.getItem('todo-club-date');
    if (savedTodos) {
      try {
        const parsedTodos = JSON.parse(savedTodos);
        // 각 날짜별로 createdAt을 Date 객체로 변환
        const convertedTodos: Record<string, ClientTodo[]> = {};
        Object.keys(parsedTodos).forEach(dateKey => {
          convertedTodos[dateKey] = parsedTodos[dateKey].map((todo: any) => ({
            ...todo,
            createdAt: new Date(todo.createdAt)
          }));
        });
        setTodosByDate(convertedTodos);
      } catch (error) {
        console.error('Failed to parse todos from localStorage:', error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('todo-club-date', JSON.stringify(todosByDate));
  }, [todosByDate]);

  const addTodo = (text: string) => {
    if (todos.length >= MAX_TODOS) {
      alert(`최대 ${MAX_TODOS}개의 할 일만 추가할 수 있습니다.`);
      return;
    }

    if (!text.trim()) return;

    const newTodo: ClientTodo = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false,
      tags: [],
      createdAt: new Date()
    };

    setTodosByDate(prev => ({
      ...prev,
      [currentDateKey]: [...(prev[currentDateKey] || []), newTodo]
    }));
  };

  const toggleTodo = (id: string) => {
    setTodosByDate(prev => ({
      ...prev,
      [currentDateKey]: (prev[currentDateKey] || []).map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    }));
  };

  const deleteTodo = (id: string) => {
    setTodosByDate(prev => ({
      ...prev,
      [currentDateKey]: (prev[currentDateKey] || []).filter(todo => todo.id !== id)
    }));
  };

  const addTag = (todoId: string, tag: string) => {
    if (!tag.trim()) return;

    const formattedTag = tag.startsWith('#') ? tag : `#${tag}`;

    setTodosByDate(prev => ({
      ...prev,
      [currentDateKey]: (prev[currentDateKey] || []).map(todo =>
        todo.id === todoId && !todo.tags.includes(formattedTag)
          ? { ...todo, tags: [...todo.tags, formattedTag] }
          : todo
      )
    }));
  };

  const removeTag = (todoId: string, tag: string) => {
    setTodosByDate(prev => ({
      ...prev,
      [currentDateKey]: (prev[currentDateKey] || []).map(todo =>
        todo.id === todoId
          ? { ...todo, tags: todo.tags.filter(t => t !== tag) }
          : todo
      )
    }));
  };

  const goToPreviousDay = useCallback(() => {
    // 이전 날짜로 이동 → 오른쪽으로 슬라이드 아웃
    setSlideDirection('right');
    setCurrentDate(prevDate => {
      const prevDay = new Date(prevDate);
      prevDay.setDate(prevDay.getDate() - 1);
      prevDay.setHours(0, 0, 0, 0); // 시간 정보 제거
      return prevDay;
    });
  }, []);

  const goToNextDay = useCallback(() => {
    // 다음 날짜로 이동 → 왼쪽으로 슬라이드 아웃
    setSlideDirection('left');
    setCurrentDate(prevDate => {
      const nextDay = new Date(prevDate);
      nextDay.setDate(nextDay.getDate() + 1);
      nextDay.setHours(0, 0, 0, 0); // 시간 정보 제거
      return nextDay;
    });
  }, []);

  return {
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
    canAddMore: todos.length < MAX_TODOS,
    maxReached: todos.length >= MAX_TODOS
  };
};