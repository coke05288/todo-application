import { supabase } from '../lib/supabase'
import { Todo, ClientTodo } from '../types/Todo'

// Supabase Todo를 클라이언트 Todo로 변환
export const convertToClientTodo = (todo: Todo): ClientTodo => {
  return {
    id: todo.id,
    text: todo.content,
    completed: todo.completed,
    tags: todo.tag ? [todo.tag] : [],
    createdAt: new Date(todo.created_at)
  }
}

// 클라이언트 데이터를 Supabase Todo로 변환
export const convertToSupabaseTodo = (
  text: string, 
  userId: string, 
  completed = false,
  tag?: string | null
): Omit<Todo, 'id' | 'created_at' | 'updated_at'> => {
  return {
    user_id: userId,
    content: text,
    completed,
    tag: tag || undefined
  }
}

export class TodoService {
  // 사용자의 모든 투두 가져오기 (최근 5개만)
  static async getUserTodos(userId: string, date?: string): Promise<ClientTodo[]> {
    try {
      let query = supabase
        .from('todos')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5) // 최대 5개 제한

      // 특정 날짜 필터링은 제거 - 모든 최근 투두를 가져와서 클라이언트에서 관리
      // Supabase 스키마상 날짜별로 구분하지 않고 사용자별로만 관리

      const { data, error } = await query

      if (error) {
        console.error('Error fetching todos:', error)
        throw error
      }

      return (data || []).map(convertToClientTodo)
    } catch (error) {
      console.error('Error in getUserTodos:', error)
      throw error
    }
  }

  // 새 투두 추가
  static async addTodo(text: string, userId: string): Promise<ClientTodo> {
    try {
      const todoData = convertToSupabaseTodo(text, userId)

      const { data, error } = await supabase
        .from('todos')
        .insert([todoData])
        .select()
        .single()

      if (error) {
        console.error('Error adding todo:', error)
        throw error
      }

      return convertToClientTodo(data)
    } catch (error) {
      console.error('Error in addTodo:', error)
      throw error
    }
  }

  // 투두 완료 상태 토글
  static async toggleTodo(todoId: string): Promise<ClientTodo> {
    try {
      // 먼저 현재 상태 가져오기
      const { data: currentTodo, error: fetchError } = await supabase
        .from('todos')
        .select('completed')
        .eq('id', todoId)
        .single()

      if (fetchError) throw fetchError

      // 상태 업데이트
      const { data, error } = await supabase
        .from('todos')
        .update({ 
          completed: !currentTodo.completed,
          updated_at: new Date().toISOString()
        })
        .eq('id', todoId)
        .select()
        .single()

      if (error) {
        console.error('Error toggling todo:', error)
        throw error
      }

      return convertToClientTodo(data)
    } catch (error) {
      console.error('Error in toggleTodo:', error)
      throw error
    }
  }

  // 투두 삭제
  static async deleteTodo(todoId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', todoId)

      if (error) {
        console.error('Error deleting todo:', error)
        throw error
      }
    } catch (error) {
      console.error('Error in deleteTodo:', error)
      throw error
    }
  }

  // 태그 추가 (기존 투두 업데이트)
  static async addTag(todoId: string, tag: string): Promise<ClientTodo> {
    try {
      const formattedTag = tag.startsWith('#') ? tag : `#${tag}`

      const { data, error } = await supabase
        .from('todos')
        .update({ 
          tag: formattedTag,
          updated_at: new Date().toISOString()
        })
        .eq('id', todoId)
        .select()
        .single()

      if (error) {
        console.error('Error adding tag:', error)
        throw error
      }

      return convertToClientTodo(data)
    } catch (error) {
      console.error('Error in addTag:', error)
      throw error
    }
  }

  // 태그 제거
  static async removeTag(todoId: string): Promise<ClientTodo> {
    try {
      const { data, error } = await supabase
        .from('todos')
        .update({ 
          tag: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', todoId)
        .select()
        .single()

      if (error) {
        console.error('Error removing tag:', error)
        throw error
      }

      return convertToClientTodo(data)
    } catch (error) {
      console.error('Error in removeTag:', error)
      throw error
    }
  }
}