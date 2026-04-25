let projects = []; // Stores all projects
let currentProjectId = null;  // Currently selected project ID
let currentFilter = "all";  // Current filter state
let editingTaskId = null;  // Stores task being edited

// Create a simple unique ID
function createId(prefix) {
  return prefix + "_" + Date.now();
}

// Save data to Local Storage
function saveProjects() {
  localStorage.setItem("projects", JSON.stringify(projects));
}

// Get the currently selected project
function loadProjects() {
  const data = localStorage.getItem("projects");
  if (data) projects = JSON.parse(data);
}

function getCurrentProject() {
  return projects.find(p => p.id === currentProjectId);
}

/* =======================
   MODALS
======================= */

function showAddProjectModal() {
  document.getElementById("add-project-modal").classList.remove("hidden");
}

function hideAddProjectModal() {
  document.getElementById("add-project-modal").classList.add("hidden");
}

function showAddTaskModal() {
  if (!currentProjectId) {
    alert("Select a project first");
    return;
  }
  document.getElementById("add-task-modal").classList.remove("hidden");
}

function hideAddTaskModal() {
  document.getElementById("add-task-modal").classList.add("hidden");
  document.getElementById("new-task-title").value = "";
  document.getElementById("new-task-due").value = "";
}

function showEditTaskModal(task) {
  editingTaskId = task.id;

  document.getElementById("edit-task-title").value = task.title;
  document.getElementById("edit-task-priority").value = task.priority;
  // Fixed: Make sure due date is also loaded in edit modal
  document.getElementById("edit-task-due").value = task.dueDate || "";

  document.getElementById("edit-task-modal").classList.remove("hidden");
}

function hideEditTaskModal() {
  editingTaskId = null;
  document.getElementById("edit-task-modal").classList.add("hidden");
}

/* =======================
   DATE / DUE LOGIC
======================= */

// Check if task is overdue
function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  return new Date(task.dueDate) < new Date();
}

/* =======================
   PROGRESS CALCULATION
======================= */
// Calculate % completion of a project
function getProjectProgress(project) {
  if (!project || project.tasks.length === 0) return 0;
  const completed = project.tasks.filter(t => t.completed).length;
  return Math.round((completed / project.tasks.length) * 100);
}

/* =======================
   RENDER PROJECTS (UPDATED with Delete Button)
======================= */
// Display projects in sidebar
function renderProjects() {
  const list = document.getElementById("projects-list");
  list.innerHTML = "";

  projects.forEach(project => {
    const div = document.createElement("div");

    div.className = "p-3 mb-2 bg-zinc-800 rounded cursor-pointer group relative";
    if (project.id === currentProjectId) {
      div.classList.add("border", "border-emerald-500");
    }

    div.innerHTML = `
      <div class="flex justify-between items-start">
        <div onclick="selectProject('${project.id}')" class="flex-1">
          <strong>${project.name}</strong><br />
          <small class="text-zinc-400">${project.tasks.length} tasks • ${getProjectProgress(project)}%</small>
        </div>
        <button onclick="deleteProject('${project.id}'); event.stopImmediatePropagation();" 
                class="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 transition-colors p-1">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    `;

    list.appendChild(div);
  });
}

// Helper function to select project (cleaner than inline onclick)
window.selectProject = function(projectId) {
  currentProjectId = projectId;
  renderProjects();
  renderTasks();
};

/* =======================
   DELETE PROJECT FUNCTION (NEW)
======================= */
function deleteProject(projectId) {
  if (!confirm("Are you sure you want to delete this project and all its tasks?")) {
    return;
  }

  // If we're deleting the currently selected project, clear selection
  if (currentProjectId === projectId) {
    currentProjectId = null;
  }

  // Remove the project
  projects = projects.filter(p => p.id !== projectId);

  saveProjects();
  renderProjects();
  renderTasks();

  // If no projects left, show sample project again
  if (projects.length === 0) {
    initSampleProject();
  }
}

/* =======================
   RENDER TASKS
======================= */

// Display tasks for current project
function renderTasks() {
  const project = getCurrentProject();
  const container = document.getElementById("tasks-list");

  document.getElementById("current-project-name").textContent =
    project ? project.name : "Select a Project";

  container.innerHTML = "";

  if (!project || project.tasks.length === 0) {
    container.innerHTML = "<p class='text-zinc-400 py-8 text-center'>No tasks available. Add some tasks to get started!</p>";
    updateProgressUI();
    return;
  }

  // Apply filter logic
  let tasksToShow = project.tasks;

  if (currentFilter === "pending") {
    tasksToShow = project.tasks.filter(t => !t.completed);
  }

  if (currentFilter === "completed") {
    tasksToShow = project.tasks.filter(t => t.completed);
  }

  tasksToShow.forEach(task => {
    const div = document.createElement("div");

    div.className =
      "p-4 mb-3 rounded flex justify-between items-center " +
      (isOverdue(task)
        ? "bg-red-900 border border-red-500"
        : "bg-zinc-900");

    div.innerHTML = `
      <div class="flex-1">
        <p class="${task.completed ? "line-through opacity-60" : ""}">
          ${task.title}
        </p>
        <small class="text-zinc-400">
          Priority: ${task.priority} • 
          Due: ${task.dueDate ? task.dueDate : "No due date"}
        </small>
      </div>

      <div class="flex gap-3 items-center">
        <input type="checkbox" ${task.completed ? "checked" : ""} class="w-5 h-5 accent-emerald-500" />
        <button class="text-blue-400 hover:text-blue-500 transition-colors">Edit</button>
        <button class="text-red-400 hover:text-red-500 transition-colors">✖</button>
      </div>
    `;

    // Toggle completion
    div.querySelector("input").onchange = () => {
      task.completed = !task.completed;
      saveProjects();
      renderTasks();
      renderProjects();
    };

    // Edit task
    div.querySelector(".text-blue-400").onclick = () => {
      showEditTaskModal(task);
    };

    // Delete task
    div.querySelector(".text-red-400").onclick = () => {
      if (confirm("Delete this task?")) {
        project.tasks = project.tasks.filter(t => t.id !== task.id);
        saveProjects();
        renderTasks();
        renderProjects();
      }
    };

    container.appendChild(div);
  });

  updateProgressUI();
}

/* =======================
   PROGRESS UI
======================= */

function updateProgressUI() {
  const project = getCurrentProject();
  const progress = project ? getProjectProgress(project) : 0;

  document.getElementById("progress-percentage").textContent = progress + "%";
  document.getElementById("progress-bar").style.width = progress + "%";
  document.getElementById("task-count").textContent =
    project ? project.tasks.length + " tasks" : "0 tasks";
}

/* =======================
   FILTERS
======================= */

function filterTasks(type) {
  currentFilter = type;
  renderTasks();
}

/* =======================
   PROJECT ACTIONS
======================= */

function addNewProject() {
  const input = document.getElementById("new-project-name");
  const name = input.value.trim();

  if (!name) {
    alert("Enter project name");
    return;
  }

  const project = {
    id: createId("project"),
    name,
    tasks: []
  };

  projects.push(project);
  currentProjectId = project.id;

  saveProjects();
  hideAddProjectModal();
  input.value = "";

  renderProjects();
  renderTasks();
}

/* =======================
   TASK ACTIONS
======================= */

function addNewTask() {
  const title = document.getElementById("new-task-title").value.trim();
  const priority = document.getElementById("new-task-priority").value;
  const dueDate = document.getElementById("new-task-due").value;

  if (!title) {
    alert("Enter task title");
    return;
  }

  const project = getCurrentProject();
  if (!project) return;

  project.tasks.push({
    id: createId("task"),
    title,
    priority,
    dueDate,
    completed: false
  });

  saveProjects();
  hideAddTaskModal();
  renderTasks();
  renderProjects();
}

/* =======================
   EDIT TASK
======================= */

function saveEditedTask() {
  const project = getCurrentProject();
  if (!project) return;

  const task = project.tasks.find(t => t.id === editingTaskId);
  if (!task) return;

  task.title = document.getElementById("edit-task-title").value.trim();
  task.priority = document.getElementById("edit-task-priority").value;
  task.dueDate = document.getElementById("edit-task-due").value || null;

  saveProjects();
  hideEditTaskModal();
  renderTasks();
  renderProjects();
}

/* =======================
   SAMPLE PROJECT (Helper)
======================= */
function initSampleProject() {
  projects.push({
    id: createId("project"),
    name: "Website Redesign",
    tasks: []
  });
  currentProjectId = projects[0].id;
  saveProjects();
}

/* =======================
   INITIALIZATION
======================= */

function initApp() {
  loadProjects();

  if (projects.length === 0) {
    initSampleProject();
  } else {
    // If we have projects but none selected, select the first one
    if (!currentProjectId && projects.length > 0) {
      currentProjectId = projects[0].id;
    }
  }

  renderProjects();
  renderTasks();
}

window.onload = initApp;