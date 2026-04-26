<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { listTodosApi, createTodoApi, updateTodoApi, deleteTodoApi } from '@/api/todo'
import type { Todo } from '@/api/todo'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const todos = ref<Todo[]>([])
const newTitle = ref('')
const loading = ref(false)
const editingId = ref<number | null>(null)
const editingTitle = ref('')

const completedCount = computed(() => todos.value.filter((t) => t.completed).length)
const totalCount = computed(() => todos.value.length)

async function fetchTodos() {
  loading.value = true
  try {
    const res = await listTodosApi()
    if (res.code === 200) {
      todos.value = res.data || []
    }
  } finally {
    loading.value = false
  }
}

async function addTodo() {
  const title = newTitle.value.trim()
  if (!title) return
  try {
    const res = await createTodoApi({ title })
    if (res.code === 200) {
      todos.value.push(res.data)
      newTitle.value = ''
    }
  } catch {
    /* handled by interceptor */
  }
}

async function toggleComplete(todo: Todo) {
  try {
    const res = await updateTodoApi(todo.id, { completed: !todo.completed })
    if (res.code === 200) {
      const idx = todos.value.findIndex((t) => t.id === todo.id)
      if (idx !== -1) todos.value[idx] = res.data
    }
  } catch {
    /* handled by interceptor */
  }
}

function startEdit(todo: Todo) {
  editingId.value = todo.id
  editingTitle.value = todo.title
}

function cancelEdit() {
  editingId.value = null
  editingTitle.value = ''
}

async function saveEdit(todo: Todo) {
  const title = editingTitle.value.trim()
  if (!title || title === todo.title) {
    cancelEdit()
    return
  }
  try {
    const res = await updateTodoApi(todo.id, { title })
    if (res.code === 200) {
      const idx = todos.value.findIndex((t) => t.id === todo.id)
      if (idx !== -1) todos.value[idx] = res.data
    }
  } catch {
    /* handled by interceptor */
  }
  cancelEdit()
}

async function removeTodo(id: number) {
  try {
    const res = await deleteTodoApi(id)
    if (res.code === 200) {
      todos.value = todos.value.filter((t) => t.id !== id)
    }
  } catch {
    /* handled by interceptor */
  }
}

onMounted(fetchTodos)
</script>

<template>
  <div class="todo-page">
    <header class="todo-header">
      <div class="header-left">
        <h1>待办事项</h1>
        <span class="stats">{{ completedCount }} / {{ totalCount }} 已完成</span>
      </div>
      <div class="header-right">
        <span class="user-info">{{ authStore.username }}</span>
        <button class="btn-logout" @click="authStore.logout()">退出</button>
      </div>
    </header>

    <div class="todo-input-wrapper">
      <form @submit.prevent="addTodo" class="todo-form">
        <input
          v-model="newTitle"
          type="text"
          placeholder="添加新的待办事项..."
          class="todo-input"
        />
        <button type="submit" class="btn-add" :disabled="!newTitle.trim()">添加</button>
      </form>
    </div>

    <div v-if="loading" class="loading">加载中...</div>

    <div v-else-if="todos.length === 0" class="empty">
      <p>暂无待办事项，添加一个吧</p>
    </div>

    <ul v-else class="todo-list">
      <li v-for="todo in todos" :key="todo.id" :class="['todo-item', { completed: todo.completed }]">
        <div class="todo-left">
          <input
            type="checkbox"
            :checked="todo.completed"
            @change="toggleComplete(todo)"
            class="todo-checkbox"
          />
          <template v-if="editingId === todo.id">
            <input
              v-model="editingTitle"
              class="edit-input"
              @keyup.enter="saveEdit(todo)"
              @keyup.escape="cancelEdit"
              ref="editInput"
            />
          </template>
          <span v-else class="todo-title" @dblclick="startEdit(todo)">{{ todo.title }}</span>
        </div>
        <div class="todo-actions">
          <template v-if="editingId === todo.id">
            <button class="btn-action save" @click="saveEdit(todo)">保存</button>
            <button class="btn-action cancel" @click="cancelEdit">取消</button>
          </template>
          <template v-else>
            <button class="btn-action edit" @click="startEdit(todo)">编辑</button>
            <button class="btn-action delete" @click="removeTodo(todo.id)">删除</button>
          </template>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.todo-page {
  max-width: 680px;
  margin: 0 auto;
  padding: 40px 20px;
}

.todo-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.header-left h1 {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

.stats {
  font-size: 14px;
  color: #888;
  margin-left: 12px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  font-size: 14px;
  color: #666;
  background: #f0f0f0;
  padding: 4px 12px;
  border-radius: 20px;
}

.btn-logout {
  padding: 6px 16px;
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  color: #666;
  transition: all 0.2s;
}

.btn-logout:hover {
  border-color: #e74c3c;
  color: #e74c3c;
}

.todo-form {
  display: flex;
  gap: 10px;
}

.todo-input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e8e8e8;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
  transition: border-color 0.2s;
}

.todo-input:focus {
  border-color: #667eea;
}

.btn-add {
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  cursor: pointer;
  transition: opacity 0.2s;
  white-space: nowrap;
}

.btn-add:hover:not(:disabled) {
  opacity: 0.9;
}

.btn-add:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading,
.empty {
  text-align: center;
  padding: 40px;
  color: #999;
  font-size: 15px;
}

.todo-list {
  list-style: none;
  padding: 0;
  margin-top: 20px;
}

.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 10px;
  margin-bottom: 8px;
  transition: all 0.2s;
}

.todo-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.todo-item.completed {
  opacity: 0.6;
}

.todo-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.todo-checkbox {
  width: 20px;
  height: 20px;
  cursor: pointer;
  accent-color: #667eea;
  flex-shrink: 0;
}

.todo-title {
  font-size: 15px;
  color: #333;
  cursor: default;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.completed .todo-title {
  text-decoration: line-through;
  color: #aaa;
}

.edit-input {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid #667eea;
  border-radius: 6px;
  font-size: 15px;
  outline: none;
}

.todo-actions {
  display: flex;
  gap: 6px;
  margin-left: 12px;
  flex-shrink: 0;
}

.btn-action {
  padding: 4px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.btn-action.edit {
  color: #667eea;
}
.btn-action.edit:hover {
  background: #667eea;
  color: #fff;
  border-color: #667eea;
}

.btn-action.delete {
  color: #e74c3c;
}
.btn-action.delete:hover {
  background: #e74c3c;
  color: #fff;
  border-color: #e74c3c;
}

.btn-action.save {
  color: #27ae60;
}
.btn-action.save:hover {
  background: #27ae60;
  color: #fff;
  border-color: #27ae60;
}

.btn-action.cancel {
  color: #999;
}
.btn-action.cancel:hover {
  background: #999;
  color: #fff;
  border-color: #999;
}

.todo-input-wrapper {
  margin-bottom: 10px;
}
</style>
