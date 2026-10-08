// 変数定義
const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
const cleartasks = JSON.parse(localStorage.getItem("cleartasks")) || [];

console.log(tasks);
console.log(cleartasks);
// タスクの保存ボタン

document.getElementById("button").addEventListener("click",() => {
    const name = document.getElementById("nameInput").value;
    const date = document.getElementById("dateInput").value;
    const time = document.getElementById("timeInput").value;
    const memo = document.getElementById("memoInput").value;
    const save = document.getElementById("save")

    if (!name || !date || !time) {
        alert('すべての項目を入力してください');
        save.textContent = "";
        return;
    } else {
        tasks.push({name,date,time,memo});
        save.textContent = name+"を保存しました";
    }

// ローカルストレージに保存

localStorage.setItem("tasks",JSON.stringify(tasks));
localStorage.setItem("cleartasks",JSON.stringify(cleartasks));

// フォームの中身をカラにする処理

document.getElementById("nameInput").value="";
document.getElementById("dateInput").value="";
document.getElementById("timeInput").value="";
document.getElementById("memoInput").value="";
});