import request from '@/utils/request'

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
}

export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export function loginApi(data: LoginRequest) {
  return request.post<unknown, ApiResponse<{ token: string; username: string }>>('/auth/login', data)
}

export function registerApi(data: RegisterRequest) {
  return request.post<unknown, ApiResponse<{ id: number; username: string }>>('/auth/register', data)
}

export function getProfileApi() {
  return request.get<unknown, ApiResponse<{ userId: number; username: string }>>('/auth/profile')
}
