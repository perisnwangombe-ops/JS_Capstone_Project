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
