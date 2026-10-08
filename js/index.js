// 変数の読み込み、変数定義
const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
const cleartasks = JSON.parse(localStorage.getItem("cleartasks")) || [];

localStorage.setItem("tasks",JSON.stringify(tasks));
localStorage.setItem("cleartasks",JSON.stringify(cleartasks));

const listElement = document.getElementById("task-value");
const clearlistElement = document.getElementById("clear-task-value");

console.log(tasks);
console.log(cleartasks);

const listnone = document.getElementById("listnone");
const clearlistnone = document.getElementById("clearlistnone");

// 保存したタスクの一括削除ボタン

document.getElementById("delete").addEventListener("click",() => {
    tasks.length = 0;
    localStorage.removeItem("tasks");
    listElement.innerHTML = "";
    listnone.textContent = "現在のタスクはありません";
    location.reload();
});

document.getElementById("clear-delete").addEventListener("click",() => {
    cleartasks.length = 0;
    localStorage.removeItem("cleartasks");
    clearlistElement.innerHTML = "";
    clearlistnone.textContent = "完了済みのタスクはありません";
    location.reload();
});

// タスクが存在しない場合の表示する文字

if (cleartasks.length === 0) {
    clearlistnone.textContent = "現在のタスクはありません";
}

if (tasks.length === 0) {
    listnone.textContent = "現在のタスクはありません";
}

// 保存したタスクの表示

tasks.forEach(function(task,index) {
    const li = document.createElement("li");
    li.textContent = task.name+ "\n" +task.date+"\n"+task.time+"\n"+task.memo;
    li.style.whiteSpace = "pre-line"; // \nを改行として出力し、複数の変数を一つにまとめる
    listElement.appendChild(li);

    // 完了ボタン
    
    const clearbutton = document.createElement("button");
    clearbutton.textContent = "完了";
    clearbutton.addEventListener("click", () => {
        // tasksからcleartasksへ移動する
        const [doneTask] = tasks.splice(index, 1);
        cleartasks.push(doneTask);
        localStorage.setItem("tasks", JSON.stringify(tasks));
        localStorage.setItem("cleartasks", JSON.stringify(cleartasks));
        location.reload(); 
    });

    // 各タスクの削除ボタン
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "削除";
    deleteBtn.addEventListener("click", () => {
        tasks.splice(index, 1);
        localStorage.setItem("tasks", JSON.stringify(tasks));
        location.reload();
    });

    li.appendChild(clearbutton);
    li.appendChild(deleteBtn);
});

cleartasks.forEach(function(task,index) {
    // 削除用のボタン
    const li = document.createElement("li");
    li.textContent = task.name+ "\n" +task.date+"\n"+task.time+"\n"+task.memo;
    li.style.whiteSpace = "pre-line";
    clearlistElement.appendChild(li);

    const deletebutton = document.createElement("button");
    deletebutton.textContent = "削除";
    deletebutton.addEventListener("click", () => {
        cleartasks.splice(index,1);
        localStorage.setItem("cleartasks",JSON.stringify(cleartasks));
        location.reload();
    });

    // 完了済みに置いたタスクを戻すボタン
    
    const returnbutton = document.createElement("button");
    returnbutton.textContent = "戻す";
    returnbutton.addEventListener("click",() => {
        const [returntask] = cleartasks.splice(index, 1);
        tasks.push(returntask);
        localStorage.setItem("cleartasks", JSON.stringify(cleartasks));
        localStorage.setItem("tasks",JSON.stringify(tasks));
        location.reload(); 
    });
    li.appendChild(returnbutton);
    li.appendChild(deletebutton);
});