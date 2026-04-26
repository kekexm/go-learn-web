<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const isLogin = ref(true)
const username = ref('')
const password = ref('')
const message = ref('')
const messageType = ref<'success' | 'error'>('error')
const loading = ref(false)

async function handleSubmit() {
  if (!username.value || !password.value) {
    message.value = '请填写用户名和密码'
    messageType.value = 'error'
    return
  }

  loading.value = true
  message.value = ''

  try {
    if (isLogin.value) {
      const res = await authStore.login({ username: username.value, password: password.value })
      if (res.code !== 200) {
        message.value = res.message
        messageType.value = 'error'
      }
    } else {
      if (password.value.length < 6) {
        message.value = '密码至少 6 个字符'
        messageType.value = 'error'
        loading.value = false
        return
      }
      if (username.value.length < 3) {
        message.value = '用户名至少 3 个字符'
        messageType.value = 'error'
        loading.value = false
        return
      }
      const res = await authStore.register({ username: username.value, password: password.value })
      if (res.code === 200) {
        message.value = '注册成功，请登录'
        messageType.value = 'success'
        isLogin.value = true
      } else {
        message.value = res.message
        messageType.value = 'error'
      }
    }
  } catch (err: unknown) {
    const error = err as { response?: { data?: { message?: string } } }
    message.value = error.response?.data?.message || '请求失败，请检查后端服务是否启动'
    messageType.value = 'error'
  } finally {
    loading.value = false
  }
}

function toggleMode() {
  isLogin.value = !isLogin.value
  message.value = ''
}
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <h2>{{ isLogin ? '登录' : '注册' }}</h2>

      <div v-if="message" :class="['message', messageType]">{{ message }}</div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="username">用户名</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="请输入用户名"
            autocomplete="username"
          />
        </div>

        <div class="form-group">
          <label for="password">密码</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="请输入密码"
            autocomplete="current-password"
          />
        </div>

        <button type="submit" class="btn-primary" :disabled="loading">
          {{ loading ? '处理中...' : isLogin ? '登录' : '注册' }}
        </button>
      </form>

      <p class="toggle-text">
        {{ isLogin ? '还没有账号？' : '已有账号？' }}
        <a href="#" @click.prevent="toggleMode">{{ isLogin ? '去注册' : '去登录' }}</a>
      </p>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  background: #fff;
  border-radius: 12px;
  padding: 40px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.login-card h2 {
  text-align: center;
  color: #333;
  margin-bottom: 24px;
  font-size: 24px;
  font-weight: 600;
}

.message {
  padding: 10px 14px;
  border-radius: 6px;
  margin-bottom: 16px;
  font-size: 14px;
}
.message.error {
  background: #fee;
  color: #c00;
  border: 1px solid #fcc;
}
.message.success {
  background: #efe;
  color: #080;
  border: 1px solid #cfc;
}

.form-group {
  margin-bottom: 18px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  color: #555;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 15px;
  transition: border-color 0.2s;
  outline: none;
  box-sizing: border-box;
}

.form-group input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.15);
}

.btn-primary {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-primary:hover:not(:disabled) {
  opacity: 0.9;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.toggle-text {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #666;
}

.toggle-text a {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
}

.toggle-text a:hover {
  text-decoration: underline;
}
</style>
