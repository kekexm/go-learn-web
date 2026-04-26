import request from '@/utils/request'
import type { ApiResponse } from './auth'

export interface Todo {
  id: number
  userId: number
  title: string
  completed: boolean
}

export interface CreateTodoRequest {
  title: string
}

export interface UpdateTodoRequest {
  title?: string
  completed?: boolean
}

export function listTodosApi() {
  return request.get<unknown, ApiResponse<Todo[]>>('/todos')
}

export function getTodoApi(id: number) {
  return request.get<unknown, ApiResponse<Todo>>(`/todos/${id}`)
}

export function createTodoApi(data: CreateTodoRequest) {
  return request.post<unknown, ApiResponse<Todo>>('/todos', data)
}

export function updateTodoApi(id: number, data: UpdateTodoRequest) {
  return request.put<unknown, ApiResponse<Todo>>(`/todos/${id}`, data)
}

export function deleteTodoApi(id: number) {
  return request.delete<unknown, ApiResponse<null>>(`/todos/${id}`)
}
