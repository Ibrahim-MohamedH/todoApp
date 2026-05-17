let tasks = [];
let currentFilter = "all";
let editingId = null;
const taskKey = 'Tasks';
const themeKey = "THEME";
const maxLength = 120;
// Add Task
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const charCount = document.getElementById("charCount");
const validationMsg = document.getElementById("validationMsg");
// filters
const filterBtns = document.querySelectorAll(".filter-btn");
// List Task
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const appFooter = document.getElementById("appFooter");
const remainingCount = document.getElementById("remainingCount");
const clearCompleted = document.getElementById("clearCompleted");
// nav
const themeToggle = document.getElementById("themeToggle");
const taskCounter = document.getElementById("taskCounter");
// Modal
const modalOverlay = document.getElementById("modalOverlay");
const editInput = document.getElementById("editInput");
const editValidationMsg = document.getElementById("editValidationMsg");
const modalCancel = document.getElementById("modalCancel");
const modalSave = document.getElementById("modalSave");

// ================ LocalStorage Helpers ============

// get Tasks From LocalStorage
function loadTasksFromStorage() {
  const raw = localStorage.getItem(taskKey); // string
  return JSON.parse(raw) || [];
}

// Save Tasks in LocalStorage
function saveTasksToStorage() {
  localStorage.setItem(taskKey, JSON.stringify(tasks));
}

function loadThemeFromStorage() {
  return localStorage.getItem(themeKey) || "light";
}
function saveThemeToStorage(theme) {
  localStorage.setItem(themeKey, theme);
}

// ========== THEMES =========
function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark-mode");
  } else {
    document.body.classList.remove("dark-mode");
  }
  saveThemeToStorage(theme);
}
function toggleTheme() {
  const isDark = document.body.classList.contains("dark-mode");
  applyTheme(isDark ? "light" : "dark");
}

// Create Tasks
function createTask(text) {
  const { valid, message } = validateTask(text, tasks);
  if (!valid) {
    showValidation(validationMsg, message);
    return;
  }
  clearValidation(validationMsg)
  const newTask = {
    id: Math.random().toString().slice(2, 7),
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);
  taskInput.value='';
  saveTasksToStorage();
  renderTasks();
  updateStats();
  updateCharCount(maxLength);

}

// ====== RENDER TASK =========
function renderTasks() {
  const filteredTasks = getfilteredTasks()
  taskList.innerHTML = "";
  if(filteredTasks.length === 0){
    emptyState.classList.add("visible")
  }else{
    emptyState.classList.remove("visible")
    filteredTasks.forEach((task) => {
      const li = buildTaskElement(task);
      taskList.innerHTML += li;
    });
  }
}

function buildTaskElement(task) {
  const element = `
    <li class="task-item ${task.completed ? "completed" : ""}" data-id="${task.id}">
        <input onChange='toggleTask("${task.id}")' ${task.completed ? "checked" : ""} type="checkbox" class="task-checkbox">
        <span class="task-text">${task.text}</span>
        <span class="task-date">${task.createdAt}</span>
        <div class="task-actions">
            <button class="btn-icon edit-btn" onclick="openEditModal('${task.id}')" >✎</button>
            <button class="btn-icon delete-btn" onclick="deleteTask('${task.id}')">✕</button>
        </div>
    </li>
    `;
  return element;
}

// ====== UPDATE TASK =========
function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  console.log(task);

  task.completed = !task.completed;
  saveTasksToStorage();
  renderTasks();
  updateStats();
}

function openEditModal(id) {
  const task = findTaskById(id);
  if (!task) {
    return;
  }
  editingId = id;
  editInput.value = task.text;
  modalOverlay.classList.add("open");
  editInput.focus();
}

function closeEditModal() {
  modalOverlay.classList.remove("open");
  editingId = null;
  editInput.value = "";
}

function saveEditedTask() {
  const newText = editInput.value;
  const { valid, message } = validateTask(newText, tasks, editingId);
  if (!valid) {
    showValidation(editValidationMsg, message);
    editInput.focus();
    return;
  }
  const task = findTaskById(editingId);
  if (task) {
    task.text = newText.trim();
    saveTasksToStorage();
    renderTasks();
  }
  closeEditModal();
}

// ====== DELETE TASK =========
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasksToStorage();
  renderTasks();
  updateStats();
}

function clearCompletedTasks(){
  tasks = tasks.filter((t) => !t.completed);
  saveTasksToStorage();
  renderTasks();
  updateStats();
  
}
// ======== Validation =========
function validateTask(text, existingTasks, excludedId = null) {
  const trimmed = text.trim();
  if (trimmed == "") {
    return {
      valid: false,
      message: "Task cannot be empty",
    };
  }
  if(trimmed.length > maxLength){
    return {
      valid: false,
      message: `Maximum ${maxLength} character allowed`,
    };
  }
  const duplicate = existingTasks.some(
    (task) =>
      task.text.toLowerCase() === trimmed.toLowerCase() &&
      task.id !== excludedId,
  );
  if (duplicate) {
    return {
      valid: false,
      message: "Task already exist",
    };
  }
  return { valid: true, message: "" };
}

function showValidation(element, message) {
  element.textContent = message;
  element.classList.add("show");
}
function clearValidation(element){
  element.textContent = '';
  element.classList.remove("show");
}
// ======== General Helpers =========

function findTaskById(id) {
  return tasks.find((t) => t.id === id);
}

function getfilteredTasks(){
  switch (currentFilter){
    case 'active':
      return tasks.filter(
        (t) => !t.completed
      );
    case "completed":
      return tasks.filter(
        (t) => t.completed
      );
    default:
      return tasks;
  }
}
function updateCharCount(remaining){
  charCount.textContent = remaining
  charCount.classList.toggle("warning", remaining < 20 && remaining > 10);
  charCount.classList.toggle("danger", remaining < 11);
}


// ======== Filters =========
function setFilter(filter){
  currentFilter = filter;
  filterBtns.forEach((btn)=>{
    btn.classList.toggle("active", btn.dataset.filter === filter)
  })
  renderTasks()
}

// ======== STATS =========
function updateStats() {
  const total = tasks.length;
  const active = tasks.filter((t) => !t.completed).length
  taskCounter.textContent = `${total} task${total !==1 && total < 10 ? 's':''}`;
  remainingCount.textContent = `${active} left`;
  if(total> 0){
    appFooter.style.display = 'flex'
  }else{
    appFooter.style.display = 'none'
  }
}

// ======== Events =========
addBtn.addEventListener("click", () => {
  createTask(taskInput.value);
});

taskInput.addEventListener("keydown", (event) => {
  if (event.key == "Enter") {
    createTask(taskInput.value);
  }
});
taskInput.addEventListener("input", ()=>{
  const len = taskInput.value.length;
  updateCharCount(120 - len);
})
themeToggle.addEventListener("click", toggleTheme);
filterBtns.forEach((btn)=>{
  btn.addEventListener("click", () => {
    setFilter(btn.dataset.filter)
  })
})
clearCompleted.addEventListener("click", clearCompletedTasks)

function init() {
  tasks = loadTasksFromStorage();
  renderTasks();
  applyTheme(loadThemeFromStorage());
  updateStats();
}

init();
