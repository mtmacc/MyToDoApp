const taskInput = document.getElementById("taskText");
const addTaskBtn = document.getElementById("addTaskBtn");
const tasksContainer = document.getElementById("tasksContainer");
const emptyState = document.getElementById("emptyState");
const printBtn = document.getElementById("printBtn");
const taskTemplate = document.getElementById("task-template");
const tasksCounter = document.getElementById("tasksCounter");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

const updateEmptyState = () => {
  const hasTasks = tasksContainer.children.length > 0;
  emptyState.style.display = hasTasks ? "none" : "block";
};

const updateCounters = () => {
  const allTasks = Array.from(tasksContainer.querySelectorAll(".task-item"));
  const activeCount = allTasks.filter(
    (task) => !task.querySelector("input[type='checkbox']").checked
  ).length;
  const completedCount = allTasks.length - activeCount;

  if (allTasks.length === 0) {
    tasksCounter.textContent = "لا توجد مهام بعد.";
  } else {
    tasksCounter.textContent = `إجمالي: ${allTasks.length} | قيد التنفيذ: ${activeCount} | منجزة: ${completedCount}`;
  }

  clearCompletedBtn.disabled = completedCount === 0;
};

const updateEmptyAndCounter = () => {
  updateEmptyState();
  updateCounters();
};

const createTaskElement = (text) => {
  const clone = taskTemplate.content.cloneNode(true);
  const listItem = clone.querySelector(".task-item");
  const checkbox = clone.querySelector("input[type='checkbox']");
  const taskText = clone.querySelector(".task-text");
  const deleteBtn = clone.querySelector(".delete-btn");

  taskText.textContent = text;

  checkbox.addEventListener("change", () => {
    listItem.classList.toggle("completed", checkbox.checked);
    applyCurrentFilter();
    updateEmptyAndCounter();
  });

  deleteBtn.addEventListener("click", () => {
    listItem.remove();
    updateEmptyAndCounter();
  });

  return clone;
};

const addTask = () => {
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }

  const newTask = createTaskElement(text);
  tasksContainer.appendChild(newTask);
  taskInput.value = "";
  taskInput.focus();
  updateEmptyAndCounter();
};

const getCurrentFilter = () => {
  const activeButton = document.querySelector(".filter-btn.active");
  return activeButton ? activeButton.dataset.filter : "all";
};

const applyCurrentFilter = () => {
  const filter = getCurrentFilter();
  const tasks = Array.from(tasksContainer.querySelectorAll(".task-item"));

  tasks.forEach((task) => {
    const checkbox = task.querySelector("input[type='checkbox']");
    const isCompleted = checkbox.checked;

    const shouldHide =
      (filter === "active" && isCompleted) ||
      (filter === "completed" && !isCompleted);

    task.style.display = shouldHide ? "none" : "flex";
  });

  updateEmptyState();
};

const printTasks = () => {
  const tasks = Array.from(tasksContainer.querySelectorAll(".task-item"));

  if (tasks.length === 0) {
    alert("لم يتم إضافة أية مهام بعد.");
    return;
  }

  const printableListItems = tasks
    .map((task, index) => {
      const checkbox = task.querySelector("input[type='checkbox']");
      const text = task.querySelector(".task-text").textContent;
      const isDone = checkbox.checked;
      const statusMark = isDone ? "checked" : "";

      return `<li>
          <label>
            <input type="checkbox" ${statusMark} />
            <span>${index + 1}. ${text}</span>
          </label>
        </li>`;
    })
    .join("");

  const printWindow = window.open("", "_blank", "width=900,height=700");

  if (!printWindow) {
    alert("تعذّر فتح نافذة الطباعة. تأكد من السماح بالنوافذ المنبثقة.");
    return;
  }

  printWindow.document.open();
  printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="ar" dir="rtl">
        <head>
          <meta charset="UTF-8" />
          <title>قائمة المهام</title>
          <style>
            body {
              font-family: 'Tajawal', sans-serif;
              margin: 40px;
              color: #0f172a;
            }
            h1 {
              text-align: center;
              margin-bottom: 24px;
            }
            ul {
              list-style: none;
              padding: 0;
              margin: 0;
              display: flex;
              flex-direction: column;
              gap: 12px;
            }
            li {
              border: 1px solid #cbd5f5;
              border-radius: 12px;
              padding: 12px 16px;
              display: flex;
              align-items: center;
              gap: 12px;
            }
            input[type='checkbox'] {
              width: 18px;
              height: 18px;
            }
            span {
              font-size: 1rem;
              font-weight: 500;
            }
          </style>
        </head>
        <body>
          <h1>قائمة المهام اليومية</h1>
          <ul>
            ${printableListItems}
          </ul>
        </body>
      </html>
    `);
  printWindow.document.close();
  printWindow.focus();

  printWindow.onload = () => {
    printWindow.print();
    printWindow.close();
  };
};

addTaskBtn.addEventListener("click", addTask);
printBtn.addEventListener("click", printTasks);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    applyCurrentFilter();
  });
});

clearCompletedBtn.addEventListener("click", () => {
  const completedTasks = tasksContainer.querySelectorAll(
    ".task-item .task-text"
  );

  Array.from(tasksContainer.querySelectorAll(".task-item")).forEach((task) => {
    const checkbox = task.querySelector("input[type='checkbox']");
    if (checkbox.checked) {
      task.remove();
    }
  });

  updateEmptyAndCounter();
  applyCurrentFilter();
});

taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTask();
  }
});

updateEmptyAndCounter();
applyCurrentFilter();
