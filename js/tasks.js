// ---------- データ ----------
const tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// ---------- 要素 ----------
const nameInput = document.getElementById("nameInput");
const dateInput = document.getElementById("dateInput");
const timeInput = document.getElementById("timeInput");
const memoInput = document.getElementById("memoInput");
const message = document.getElementById("save");

function showMessage(text, isError) {
    message.textContent = text;
    message.classList.toggle("error", isError);
}

// ---------- 保存 ----------
document.getElementById("button").addEventListener("click", () => {
    const name = nameInput.value.trim();
    const date = dateInput.value;
    const time = timeInput.value;
    const memo = memoInput.value;
    const priority = document.querySelector("input[name=priority]:checked").value;

    if (!name || !date || !time) {
        showMessage("タスク名・日付・時間を入力してください", true);
        return;
    }

    tasks.push({ name, date, time, memo, priority });
    localStorage.setItem("tasks", JSON.stringify(tasks));

    showMessage("「" + name + "」を保存しました", false);

    // フォームを空にして、続けて入力できるようにする
    nameInput.value = "";
    dateInput.value = "";
    timeInput.value = "";
    memoInput.value = "";
    document.querySelector("input[name=priority][value=mid]").checked = true;
    nameInput.focus();
});