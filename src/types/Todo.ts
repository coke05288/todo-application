export interface Todo {
  id: string;
  user_id?: string; // Supabase 연동용 사용자 ID
  content: string; // text -> content로 변경 (Supabase 스키마와 일치)
  tag?: string; // tags 배열 -> 단일 tag로 변경 (Supabase 스키마와 일치)
  completed: boolean;
  created_at: string; // createdAt -> created_at으로 변경, Date -> string
  updated_at: string; // Supabase 스키마에 맞춰 추가
}

// 클라이언트에서 사용할 Todo 타입 (기존 컴포넌트 호환용)
export interface ClientTodo {
  id: string;
  text: string; // content -> text 변환
  completed: boolean;
  tags: string[]; // tag -> tags 배열 변환
  createdAt: Date; // created_at -> createdAt 변환
}

export interface TodoContextType {
  todos: ClientTodo[];
  loading: boolean;
  error: string | null;
  addTodo: (text: string) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  addTag: (todoId: string, tag: string) => Promise<void>;
  removeTag: (todoId: string, tag: string) => Promise<void>;
}