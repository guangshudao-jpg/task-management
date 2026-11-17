// ---------- データ ----------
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

// ---------- 日付ユーティリティ ----------
const WEEK = ["日", "月", "火", "水", "木", "金", "土"];
const pad = (n) => String(n).padStart(2, "0");
const toKey = (y, m, d) => y + "-" + pad(m + 1) + "-" + pad(d); // m は 0 始まり

const now = new Date();
const todayKey = toKey(now.getFullYear(), now.getMonth(), now.getDate());

// "YYYY-MM-DD" 同士の日数差（タイムゾーンの影響を受けない）
function daysUntil(key) {
    const [y, m, d] = key.split("-").map(Number);
    const [ty, tm, td] = todayKey.split("-").map(Number);
    return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86400000);
}

// 期限の状態：overdue / today / upcoming
function dueStatus(key) {
    const diff = daysUntil(key);
    if (diff < 0) return "overdue";
    if (diff === 0) return "today";
    return "upcoming";
}

function dueLabel(key) {
    const diff = daysUntil(key);
    if (diff < 0) return "期限切れ（" + -diff + "日前）";
    if (diff === 0) return "今日まで";
    return "あと" + diff + "日";
}

function createBadge(key) {
    const badge = document.createElement("span");
    badge.className = "badge " + dueStatus(key);
    badge.textContent = dueLabel(key);
    return badge;
}

// ---------- 優先度 ----------
const PRIORITY = {
    high: { label: "優先度 高", rank: 0 },
    mid: { label: "優先度 中", rank: 1 },
    low: { label: "優先度 低", rank: 2 },
};
// 優先度のない古いデータは「中」として扱う
const priorityOf = (task) => (PRIORITY[task.priority] ? task.priority : "mid");

function createPriorityBadge(task) {
    const p = priorityOf(task);
    const badge = document.createElement("span");
    badge.className = "badge prio " + p;
    badge.textContent = PRIORITY[p].label;
    return badge;
}

// ---------- 部品 ----------
function createButton(label, className, onClick) {
    const btn = document.createElement("button");
    btn.className = "btn " + className;
    btn.textContent = label;
    btn.addEventListener("click", onClick);
    return btn;
}

function createTaskItem(task, actions, showBadge) {
    const li = document.createElement("li");
    li.className = "task-item prio-" + priorityOf(task);

    const name = document.createElement("p");
    name.className = "task-name";
    name.textContent = task.name;
    li.appendChild(name);

    const metaText = [task.date, task.time].filter(Boolean).join("　");
    const meta = document.createElement("p");
    meta.className = "task-meta";
    meta.append(metaText);
    if (showBadge && task.date) meta.appendChild(createBadge(task.date));
    meta.appendChild(createPriorityBadge(task));
    li.appendChild(meta);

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

// ---------- タスク一覧の描画 ----------
function renderLists() {
    listElement.innerHTML = "";
    clearlistElement.innerHTML = "";

    listnone.hidden = tasks.length > 0;
    clearlistnone.hidden = cleartasks.length > 0;
    count.textContent = tasks.length ? tasks.length + "件" : "";
    clearCount.textContent = cleartasks.length ? cleartasks.length + "件" : "";

    // 期限の近い順に表示（元の index は保持して操作に使う）
    tasks
        .map((task, index) => ({ task, index }))
        .sort((a, b) =>
            (a.task.date + a.task.time).localeCompare(b.task.date + b.task.time) ||
            PRIORITY[priorityOf(a.task)].rank - PRIORITY[priorityOf(b.task)].rank)
        .forEach(({ task, index }) => {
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
            listElement.appendChild(createTaskItem(task, [done, del], true));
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
        clearlistElement.appendChild(createTaskItem(task, [back, del], false));
    });
}

// ---------- カレンダー ----------
const calTitle = document.getElementById("cal-title");
const calGrid = document.getElementById("cal-grid");
const calDetail = document.getElementById("cal-detail");

let viewYear = now.getFullYear();
let viewMonth = now.getMonth();
let selectedKey = todayKey;

// 日付ごとの未完了タスク（時間順）
function tasksByDate() {
    const map = {};
    [...tasks]
        .sort((a, b) =>
            (a.time || "").localeCompare(b.time || "") ||
            PRIORITY[priorityOf(a)].rank - PRIORITY[priorityOf(b)].rank)
        .forEach((t) => {
            if (!t.date) return;
            (map[t.date] = map[t.date] || []).push(t);
        });
    return map;
}

function renderCalendar() {
    const map = tasksByDate();
    calTitle.textContent = viewYear + "年" + (viewMonth + 1) + "月";
    calGrid.innerHTML = "";

    const startDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < startDay; i++) {
        const blank = document.createElement("div");
        blank.className = "cal-blank";
        calGrid.appendChild(blank);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const key = toKey(viewYear, viewMonth, d);
        const list = map[key] || [];
        const status = dueStatus(key);

        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "cal-day";
        if (key === todayKey) cell.classList.add("is-today");
        if (key === selectedKey) cell.classList.add("selected");
        cell.setAttribute("aria-label", viewMonth + 1 + "月" + d + "日" + (list.length ? "、タスク" + list.length + "件" : ""));

        const num = document.createElement("span");
        num.className = "cal-num";
        num.textContent = d;
        cell.appendChild(num);

        // 広い画面：タスク名のチップ（最大2件）
        list.slice(0, 2).forEach((t) => {
            const chip = document.createElement("span");
            chip.className = "chip " + status;
            chip.textContent = t.name;
            cell.appendChild(chip);
        });
        if (list.length > 2) {
            const more = document.createElement("span");
            more.className = "chip more";
            more.textContent = "他" + (list.length - 2) + "件";
            cell.appendChild(more);
        }

        // 狭い画面：ドット表示
        if (list.length) {
            const dots = document.createElement("span");
            dots.className = "dots";
            list.slice(0, 4).forEach(() => {
                const dot = document.createElement("span");
                dot.className = "dot " + status;
                dots.appendChild(dot);
            });
            cell.appendChild(dots);
        }

        cell.addEventListener("click", () => {
            selectedKey = key;
            renderCalendar();
        });
        calGrid.appendChild(cell);
    }

    renderDetail(map);
}

function renderDetail(map) {
    const [y, m, d] = selectedKey.split("-").map(Number);
    const weekday = WEEK[new Date(y, m - 1, d).getDay()];
    const list = map[selectedKey] || [];

    calDetail.innerHTML = "";

    const title = document.createElement("h3");
    title.className = "cal-detail-title";
    title.textContent = m + "月" + d + "日（" + weekday + "）のタスク";
    calDetail.appendChild(title);

    if (!list.length) {
        const empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent = "この日が期限のタスクはありません";
        calDetail.appendChild(empty);
        return;
    }

    const ul = document.createElement("ul");
    list.forEach((t) => {
        const li = document.createElement("li");

        const time = document.createElement("span");
        time.className = "time";
        time.textContent = t.time || "--:--";

        const name = document.createElement("span");
        name.textContent = t.name;

        li.append(time, name, createBadge(t.date), createPriorityBadge(t));
        ul.appendChild(li);
    });
    calDetail.appendChild(ul);
}

function moveMonth(diff) {
    viewMonth += diff;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCalendar();
}

document.getElementById("cal-prev").addEventListener("click", () => moveMonth(-1));
document.getElementById("cal-next").addEventListener("click", () => moveMonth(1));
document.getElementById("cal-today").addEventListener("click", () => {
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();
    selectedKey = todayKey;
    renderCalendar();
});

// ---------- 全体の描画 ----------
function render() {
    renderLists();
    renderCalendar();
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