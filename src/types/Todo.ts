export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  tags: string[];
  createdAt: Date;
}

export interface TodoContextType {
  todos: Todo[];
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  addTag: (todoId: string, tag: string) => void;
  removeTag: (todoId: string, tag: string) => void;
}