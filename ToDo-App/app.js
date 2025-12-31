(function () {
  const STORAGE_KEY = "todo.tasks.v1";

  let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  let activeFilter = "all";

  const refs = {
    input: document.getElementById("new-task"),
    addBtn: document.getElementById("add-btn"),
    list: document.getElementById("tasks"),
    empty: document.getElementById("empty-state"),
    countTotal: document.getElementById("count-total"),
    countPending: document.getElementById("count-pending"),
    countCompleted: document.getElementById("count-completed"),
    filters: [...document.querySelectorAll(".filter")],
    template: document.getElementById("task-item-template"),
  };

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function render() {
    const visible = tasks.filter((t) => {
      if (activeFilter === "pending") return !t.completed;
      if (activeFilter === "completed") return t.completed;
      return true;
    });

    refs.list.innerHTML = "";
    refs.countTotal.textContent = tasks.length;
    const completedCount = tasks.filter((t) => t.completed).length;
    refs.countCompleted.textContent = completedCount;
    refs.countPending.textContent = tasks.length - completedCount;
    refs.empty.style.display = visible.length ? "none" : "block";

    for (const task of visible) {
      const node = refs.template.content.firstElementChild.cloneNode(true);
      node.dataset.id = task.id;
      node.classList.toggle("completed", task.completed);

      const checkbox = node.querySelector(".complete-toggle");
      checkbox.checked = task.completed;
      checkbox.addEventListener("change", () => toggleCompleted(task.id));

      const textEl = node.querySelector(".task-text");
      textEl.textContent = task.text;

      node.querySelector(".delete").addEventListener("click", () => deleteTask(task.id));
      node.querySelector(".edit").addEventListener("click", () => editTask(node, task.id));
      node.querySelector(".save").addEventListener("click", () => saveEdit(node, task.id));
      node.querySelector(".cancel").addEventListener("click", () => render());

      refs.list.appendChild(node);
    }
  }

  function addTask(text) {
    if (!text.trim()) return;
    tasks.unshift({ id: Date.now().toString(), text: text.trim(), completed: false });
    saveTasks();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    render();
  }

  function toggleCompleted(id) {
    const task = tasks.find((t) => t.id === id);
    if (task) task.completed = !task.completed;
    saveTasks();
    render();
  }

  function editTask(node, id) {
    const textSpan = node.querySelector(".task-text");
    const input = document.createElement("input");
    input.type = "text";
    input.value = textSpan.textContent;
    input.className = "edit-input";
    textSpan.replaceWith(input);

    node.querySelector(".edit").hidden = true;
    node.querySelector(".delete").hidden = true;
    node.querySelector(".save").hidden = false;
    node.querySelector(".cancel").hidden = false;
  }

  function saveEdit(node, id) {
    const input = node.querySelector(".edit-input");
    const task = tasks.find((t) => t.id === id);
    if (task && input.value.trim()) {
      task.text = input.value.trim();
    }
    saveTasks();
    render();
  }

  refs.addBtn.addEventListener("click", () => {
    addTask(refs.input.value);
    refs.input.value = "";
  });

  refs.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      addTask(refs.input.value);
      refs.input.value = "";
    }
  });

  refs.filters.forEach((btn) =>
    btn.addEventListener("click", () => {
      refs.filters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      render();
    })
  );

  render();
})();
