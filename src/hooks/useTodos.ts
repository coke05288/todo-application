import { useState, useEffect } from 'react';
import { Todo } from '../types/Todo';

const MAX_TODOS = 5;

export const useTodos = () => {
  const [todos, setTodos] = useState<Todo[]>([]);

  useEffect(() => {
    const savedTodos = localStorage.getItem('todo-application');
    if (savedTodos) {
      try {
        const parsedTodos = JSON.parse(savedTodos).map((todo: any) => ({
          ...todo,
          createdAt: new Date(todo.createdAt)
        }));
        setTodos(parsedTodos);
      } catch (error) {
        console.error('Failed to parse todos from localStorage:', error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('todo-application', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (text: string) => {
    if (todos.length >= MAX_TODOS) {
      alert(`최대 ${MAX_TODOS}개의 할 일만 추가할 수 있습니다.`);
      return;
    }
    
    if (!text.trim()) return;

    const newTodo: Todo = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false,
      tags: [],
      createdAt: new Date()
    };

    setTodos(prev => [...prev, newTodo]);
  };

  const toggleTodo = (id: string) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  const addTag = (todoId: string, tag: string) => {
    if (!tag.trim()) return;
    
    const formattedTag = tag.startsWith('#') ? tag : `#${tag}`;
    
    setTodos(prev => prev.map(todo => 
      todo.id === todoId && !todo.tags.includes(formattedTag)
        ? { ...todo, tags: [...todo.tags, formattedTag] }
        : todo
    ));
  };

  const removeTag = (todoId: string, tag: string) => {
    setTodos(prev => prev.map(todo => 
      todo.id === todoId 
        ? { ...todo, tags: todo.tags.filter(t => t !== tag) }
        : todo
    ));
  };

  return {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo,
    addTag,
    removeTag,
    canAddMore: todos.length < MAX_TODOS,
    maxReached: todos.length >= MAX_TODOS
  };
};