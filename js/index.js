const load = (key) => JSON.parse(localStorage.getItem(key)) || [];
const save = () => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("cleartasks", JSON.stringify(cleartasks));
};
 
const tasks = load("tasks");
const cleartasks = load("cleartasks");
 
// ---------- 要素 ----------
const listElement = document.getElementById("task-value");
const clearlistElement = document.getElementById("clear-task-value");
const listnone = document.getElementById("listnone");
const clearlistnone = document.getElementById("clearlistnone");
const count = document.getElementById("count");
const clearCount = document.getElementById("clear-count");
 
// ---------- 部品 ----------
function createButton(label, className, onClick) {
    const btn = document.createElement("button");
    btn.className = "btn " + className;
    btn.textContent = label;
    btn.addEventListener("click", onClick);
    return btn;
}
 
function createTaskItem(task, actions) {
    const li = document.createElement("li");
    li.className = "task-item";
 
    const name = document.createElement("p");
    name.className = "task-name";
    name.textContent = task.name;
    li.appendChild(name);
 
    const meta = [task.date, task.time].filter(Boolean).join("　");
    if (meta) {
        const metaEl = document.createElement("p");
        metaEl.className = "task-meta";
        metaEl.textContent = meta;
        li.appendChild(metaEl);
    }
 
    if (task.memo) {
        const memo = document.createElement("p");
        memo.className = "task-memo";
        memo.textContent = task.memo;
        li.appendChild(memo);
    }
 
    const box = document.createElement("div");
    box.className = "task-actions";
    actions.forEach((a) => box.appendChild(a));
    li.appendChild(box);
    return li;
}
 
// ---------- 描画 ----------
function render() {
    listElement.innerHTML = "";
    clearlistElement.innerHTML = "";
 
    listnone.hidden = tasks.length > 0;
    clearlistnone.hidden = cleartasks.length > 0;
    count.textContent = tasks.length ? tasks.length + "件" : "";
    clearCount.textContent = cleartasks.length ? cleartasks.length + "件" : "";
 
    tasks.forEach((task, index) => {
        const done = createButton("完了", "btn-done", () => {
            cleartasks.push(tasks.splice(index, 1)[0]);
            save();
            render();
        });
        const del = createButton("削除", "btn-danger", () => {
            tasks.splice(index, 1);
            save();
            render();
        });
        listElement.appendChild(createTaskItem(task, [done, del]));
    });
 
    cleartasks.forEach((task, index) => {
        const back = createButton("戻す", "", () => {
            tasks.push(cleartasks.splice(index, 1)[0]);
            save();
            render();
        });
        const del = createButton("削除", "btn-danger", () => {
            cleartasks.splice(index, 1);
            save();
            render();
        });
        clearlistElement.appendChild(createTaskItem(task, [back, del]));
    });
}
 
// ---------- 一括削除 ----------
document.getElementById("delete").addEventListener("click", () => {
    if (tasks.length && confirm("現在のタスクをすべて削除しますか？")) {
        tasks.length = 0;
        save();
        render();
    }
});
 
document.getElementById("clear-delete").addEventListener("click", () => {
    if (cleartasks.length && confirm("完了済みのタスクをすべて削除しますか？")) {
        cleartasks.length = 0;
        save();
        render();
    }
});
 
render();