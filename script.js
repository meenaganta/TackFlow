const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const filterButtons = document.getElementById("filter-buttons");
const taskCount = document.getElementById("task-count");
const totalCount = document.getElementById("total-count");
const emptyState = document.getElementById("empty-state");
const progressFill = document.getElementById("progress-fill");
const progressInfo = document.getElementById("progress-info");
const clearCompleted = document.getElementById("clear-completed");
const addBtn = document.getElementById("add-btn");
let tasks = [];
let currentFilter = "all";
function loadTasks() {
    try {
        const savedTasks = JSON.parse(localStorage.getItem("tasks"));
        tasks = Array.isArray(savedTasks) ? savedTasks.filter(task =>
            task && typeof task.id === "string" &&
            typeof task.text === "string" &&
            typeof task.completed === "boolean"
        ) : [];
    } catch {
        tasks = [];
    }
}
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}
function renderTasks() {
    taskList.replaceChildren();
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "active") return !task.completed;
        if (currentFilter === "completed") return task.completed;
        return true;
    });
    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = `task-item${task.completed ? " completed" : ""}`;
        li.dataset.id = task.id;
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", `Mark ${task.text} as ${task.completed ? "active" : "completed"}`);
        const span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;
        const actions = document.createElement("div");
        actions.className = "task-actions";
        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-btn";
        editButton.dataset.action = "edit";
        editButton.textContent = "Edit";
        editButton.setAttribute("aria-label", `Edit ${task.text}`);
        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.dataset.action = "delete";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", `Delete ${task.text}`);
        actions.append(editButton, deleteButton);
        li.append(checkbox, span, actions);
        taskList.appendChild(li);
    });
    const completedTasks = tasks.filter(task => task.completed).length;
    const activeTasks = tasks.length - completedTasks;
    const percentage = tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100);
    taskCount.textContent = `${activeTasks} tasks remaining`;
    totalCount.textContent = `${tasks.length} total tasks`;
    progressInfo.textContent = `${percentage}% completed`;
    progressFill.style.width = `${percentage}%`;
    emptyState.hidden = filteredTasks.length !== 0;
    taskList.hidden = filteredTasks.length === 0;
    clearCompleted.disabled = completedTasks === 0;
    clearCompleted.style.opacity = completedTasks === 0 ? "0.5" : "1";
}
function addTask(text) {
    const newTask = {
        id: crypto.randomUUID(),
        text: text,
        completed: false
    };
    tasks.push(newTask);
    saveTasks();
    renderTasks();
}
function updateTask(id, newText) {
    const task = tasks.find(task => task.id === id);
    if (!task) return;
    task.text = newText;
    saveTasks();
    renderTasks();
}
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}
function toggleTask(id) {
    const task = tasks.find(task => task.id === id);
    if (!task) return;
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
}
taskForm.addEventListener("submit", event => {
    event.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;
    addTask(text);
    taskInput.value = "";
    taskInput.focus();
});
taskList.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button || !taskList.contains(button)) return;
    const li = button.closest(".task-item");
    if (!li) return;
    const id = li.dataset.id;
    if (button.dataset.action === "edit") {
        const task = tasks.find(task => task.id === id);
        if (!task) return;
        const newText = prompt("Edit your task:", task.text);
        if (newText === null) return;
        const trimmedText = newText.trim();
        if (!trimmedText) {
            alert("Task cannot be empty.");
            return;
        }
        updateTask(id, trimmedText);
    }
    if (button.dataset.action === "delete") {
        deleteTask(id);
    }
});
taskList.addEventListener("change", event => {
    if (!event.target.matches(".task-checkbox")) return;
    const li = event.target.closest(".task-item");
    if (li) toggleTask(li.dataset.id);
});
filterButtons.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button || !filterButtons.contains(button)) return;
    currentFilter = button.dataset.filter;
    filterButtons.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.toggle("active", btn === button);
    });
    renderTasks();
});
clearCompleted.addEventListener("click", () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
});
loadTasks();
renderTasks();