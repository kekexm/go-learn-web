import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { loginApi, registerApi, getProfileApi } from '@/api/auth'
import type { LoginRequest, RegisterRequest } from '@/api/auth'
import router from '@/router'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const username = ref(localStorage.getItem('username') || '')

  const isLoggedIn = computed(() => !!token.value)

  async function login(data: LoginRequest) {
    const res = await loginApi(data)
    if (res.code === 200) {
      token.value = res.data.token
      username.value = res.data.username
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('username', res.data.username)
      router.push('/')
    }
    return res
  }

  async function register(data: RegisterRequest) {
    const res = await registerApi(data)
    return res
  }

  async function fetchProfile() {
    const res = await getProfileApi()
    if (res.code === 200) {
      username.value = res.data.username
    }
    return res
  }

  function logout() {
    token.value = ''
    username.value = ''
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    router.push('/login')
  }

  return { token, username, isLoggedIn, login, register, fetchProfile, logout }
})
