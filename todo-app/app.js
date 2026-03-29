(function () {
  const STORAGE_KEY = "todo-app-tasks";

  const form = document.getElementById("add-form");
  const input = document.getElementById("task-input");
  const list = document.getElementById("task-list");
  const countEl = document.getElementById("task-count");
  const clearBtn = document.getElementById("clear-completed");
  const filterBtns = document.querySelectorAll(".filter-btn");

  let tasks = load();
  let filter = "all";

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function uid() {
    return crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
  }

  function visibleTasks() {
    if (filter === "active") return tasks.filter((t) => !t.done);
    if (filter === "completed") return tasks.filter((t) => t.done);
    return tasks;
  }

  function activeCount() {
    return tasks.filter((t) => !t.done).length;
  }

  function render() {
    const items = visibleTasks();
    list.innerHTML = "";

    if (items.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty-state";
      empty.textContent =
        tasks.length === 0 ? "还没有任务，添加一条开始吧。" : "当前筛选下没有任务。";
      list.appendChild(empty);
    } else {
      items.forEach((task) => {
        list.appendChild(taskRow(task));
      });
    }

    const n = activeCount();
    countEl.textContent = n === 0 ? "全部完成" : `${n} 项未完成`;
    save();
  }

  function taskRow(task) {
    const li = document.createElement("li");
    li.className = "task-item" + (task.done ? " completed" : "");
    li.dataset.id = task.id;

    const check = document.createElement("button");
    check.type = "button";
    check.className = "task-check";
    check.setAttribute("aria-checked", task.done ? "true" : "false");
    check.setAttribute("aria-label", task.done ? "标记为未完成" : "标记为已完成");
    check.addEventListener("click", () => {
      task.done = !task.done;
      render();
    });

    const label = document.createElement("span");
    label.className = "task-label";
    label.textContent = task.text;

    const del = document.createElement("button");
    del.type = "button";
    del.className = "task-delete";
    del.setAttribute("aria-label", "删除");
    del.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14zM10 11v6M14 11v6"/></svg>';
    del.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      render();
    });

    li.append(check, label, del);
    return li;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    tasks.unshift({ id: uid(), text, done: false });
    input.value = "";
    input.focus();
    render();
  });

  clearBtn.addEventListener("click", () => {
    tasks = tasks.filter((t) => !t.done);
    render();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      render();
    });
  });

  render();
})();
