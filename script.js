// Stores all projects
let projects = [];

// Currently selected project ID
let currentProjectId = null;

// Current filter state
let currentFilter = "all";

// Create a simple unique ID
function createId(prefix) {
  return prefix + "_" + Date.now();
}

// Save data to Local Storage
function saveProjects() {
  localStorage.setItem("projects", JSON.stringify(projects));
}

// Get the currently selected project
function getCurrentProject() {
  return projects.find(p => p.id === currentProjectId);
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
   RENDER PROJECTS
======================= */
// Display projects in sidebar
function renderProjects() {
  const list = document.getElementById("projects-list");
  list.innerHTML = "";

  if (projects.length === 0) {
    list.innerHTML = "<p>No projects yet</p>";
    return;
  }

  projects.forEach(project => {
    const div = document.createElement("div");
    const progress = getProjectProgress(project);

    div.className =
      "p-3 mb-2 rounded cursor-pointer bg-zinc-800 hover:bg-zinc-700";

    if (project.id === currentProjectId) {
      div.classList.add("border", "border-emerald-500");
    }

    div.innerHTML = `
      <strong>${project.name}</strong><br/>
      <small>${project.tasks.length} tasks • ${progress}%</small>
    `;

    div.onclick = () => {
      currentProjectId = project.id;
      renderProjects();
      renderTasks();
    };

    list.appendChild(div);
  });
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
    container.innerHTML = "<p>No tasks available</p>";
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
    div.className = "p-4 mb-3 bg-zinc-900 rounded flex justify-between items-center";

    div.innerHTML = `
      <div>
        <p class="${task.completed ? "line-through opacity-60" : ""}">
          ${task.title}
        </p>
        <small>${task.priority}</small>
      </div>

      <div class="flex gap-2 items-center">
        <input type="checkbox" ${task.completed ? "checked" : ""} />
        <button class="text-red-400">✖</button>
      </div>
    `;

    // Toggle complete
    div.querySelector("input").onchange = () => {
      task.completed = !task.completed;
      saveProjects();
      renderTasks();
      renderProjects();
    };

    // Delete task
    div.querySelector("button").onclick = () => {
      project.tasks = project.tasks.filter(t => t.id !== task.id);
      saveProjects();
      renderTasks();
      renderProjects();
    };

    container.appendChild(div);
  });

  updateProgressUI();
}
