const API_BASE = '/api';

const authSection = document.getElementById('authSection');
const taskSection = document.getElementById('taskSection');
const authMessage = document.getElementById('authMessage');
const taskMessage = document.getElementById('taskMessage');

const registerBtn = document.getElementById('registerBtn');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');

const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

const taskForm = document.getElementById('taskForm');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const statusInput = document.getElementById('status');
const dueDateInput = document.getElementById('dueDate');
const taskList = document.getElementById('taskList');

let editingTaskId = null;

const getToken = () => localStorage.getItem('token');
const setToken = (token) => localStorage.setItem('token', token);
const clearToken = () => localStorage.removeItem('token');

const setMessage = (el, message, isError = false) => {
  el.textContent = message;
  el.style.color = isError ? '#cf222e' : '#57606a';
};

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`,
});

const formatDate = (value) => {
  if (!value) return 'No due date';
  return new Date(value).toLocaleDateString();
};

const handleAuthSuccess = (token, message) => {
  setToken(token);
  setMessage(authMessage, message);
  taskSection.classList.remove('hidden');
  fetchTasks();
};

const register = async () => {
  try {
    const payload = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      password: passwordInput.value,
    };

    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Register failed');

    handleAuthSuccess(data.token, data.message || 'Registered successfully');
  } catch (error) {
    setMessage(authMessage, error.message, true);
  }
};

const login = async () => {
  try {
    const payload = {
      email: emailInput.value.trim(),
      password: passwordInput.value,
    };

    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Login failed');

    handleAuthSuccess(data.token, data.message || 'Logged in successfully');
  } catch (error) {
    setMessage(authMessage, error.message, true);
  }
};

const logout = () => {
  clearToken();
  editingTaskId = null;
  taskList.innerHTML = '';
  taskSection.classList.add('hidden');
  setMessage(authMessage, 'Logged out');
  setMessage(taskMessage, '');
};

const resetTaskForm = () => {
  editingTaskId = null;
  taskForm.reset();
};

const fetchTasks = async () => {
  try {
    const response = await fetch(`${API_BASE}/tasks`, {
      headers: authHeaders(),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Could not load tasks');

    renderTasks(data);
  } catch (error) {
    if (error.message.toLowerCase().includes('unauthorized')) {
      logout();
    }
    setMessage(taskMessage, error.message, true);
  }
};

const renderTasks = (tasks) => {
  taskList.innerHTML = '';

  if (!tasks.length) {
    taskList.innerHTML = '<p>No tasks yet.</p>';
    return;
  }

  tasks.forEach((task) => {
    const item = document.createElement('div');
    item.className = 'task-item';

    item.innerHTML = `
      <h3>${task.title}</h3>
      <p class="task-meta">${task.description || 'No description'}</p>
      <p class="task-meta">Status: ${task.status}</p>
      <p class="task-meta">Due: ${formatDate(task.dueDate)}</p>
      <div class="task-actions">
        <button data-action="edit" data-id="${task._id}">Edit</button>
        <button class="danger" data-action="delete" data-id="${task._id}">Delete</button>
      </div>
    `;

    taskList.appendChild(item);
  });
};

const saveTask = async (event) => {
  event.preventDefault();

  try {
    const payload = {
      title: titleInput.value.trim(),
      description: descriptionInput.value.trim(),
      status: statusInput.value,
      dueDate: dueDateInput.value || null,
    };

    const isEditing = Boolean(editingTaskId);
    const url = isEditing ? `${API_BASE}/tasks/${editingTaskId}` : `${API_BASE}/tasks`;
    const method = isEditing ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Could not save task');

    setMessage(taskMessage, isEditing ? 'Task updated' : 'Task created');
    resetTaskForm();
    fetchTasks();
  } catch (error) {
    setMessage(taskMessage, error.message, true);
  }
};

const deleteTask = async (id) => {
  try {
    const response = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Could not delete task');

    setMessage(taskMessage, data.message || 'Task deleted');
    fetchTasks();
  } catch (error) {
    setMessage(taskMessage, error.message, true);
  }
};

const loadTaskIntoForm = async (id) => {
  try {
    const response = await fetch(`${API_BASE}/tasks`, {
      headers: authHeaders(),
    });

    const tasks = await response.json();
    if (!response.ok) throw new Error('Could not fetch tasks for editing');

    const task = tasks.find((item) => item._id === id);
    if (!task) return;

    editingTaskId = task._id;
    titleInput.value = task.title;
    descriptionInput.value = task.description || '';
    statusInput.value = task.status;
    dueDateInput.value = task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '';

    setMessage(taskMessage, 'Editing task. Click "Save Task" to update.');
  } catch (error) {
    setMessage(taskMessage, error.message, true);
  }
};

taskList.addEventListener('click', (event) => {
  const target = event.target;
  const action = target.getAttribute('data-action');
  const id = target.getAttribute('data-id');

  if (!action || !id) return;

  if (action === 'delete') {
    deleteTask(id);
  } else if (action === 'edit') {
    loadTaskIntoForm(id);
  }
});

registerBtn.addEventListener('click', register);
loginBtn.addEventListener('click', login);
logoutBtn.addEventListener('click', logout);
taskForm.addEventListener('submit', saveTask);

if (getToken()) {
  taskSection.classList.remove('hidden');
  fetchTasks();
}
