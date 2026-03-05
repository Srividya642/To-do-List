/* ELEMENTS */

const taskInput = document.getElementById("taskInput");
const dateInput = document.getElementById("dateInput");
const priorityInput = document.getElementById("priorityInput");

const popup = document.getElementById("popup");
const popupMessage = document.getElementById("popupMessage");

/* DATA */

let tasks = JSON.parse(localStorage.getItem("smartTaskManagerTasks")) || [];
const notificationSound = new Audio("sounds/notification.mp3");

/* SAVE */

function saveTasks(){
localStorage.setItem("smartTaskManagerTasks",JSON.stringify(tasks));
}

/* PRIORITY ORDER */

function getPriorityValue(priority){
return {high:1,medium:2,low:3}[priority] || 4;
}

/* ADD TASK */

function addTask(){

const title = taskInput.value.trim();
const date = dateInput.value;
const priority = priorityInput.value;

if(!title || !date){
alert("Enter task and date");
return;
}

tasks.push({
id:Date.now(),
title,
date,
priority,
status:"todo",
reminderStage:null
});

saveTasks();
renderTasks();
checkDeadlines();

taskInput.value="";
dateInput.value="";
}

/* DEADLINE CHECK */
function checkDeadlines() {

    const today = new Date();
    today.setHours(0,0,0,0);

    let updatedTasks = [];

    tasks.forEach(task => {

        const taskDate = new Date(task.date);
        taskDate.setHours(0,0,0,0);

        const diffDays =
            Math.floor((taskDate - today)/(1000*60*60*24));

        /* ❌ Remove expired */
        if(diffDays < 0) return;

        /* 🔔 TOMORROW REMINDER */
        if(diffDays === 1 && task.reminderStage !== "tomorrow") {

            sendNotification(
                `⏳ "${task.title}" is due TOMORROW`
            );

            task.reminderStage = "tomorrow";
        }

        /* 🔔 TODAY REMINDER */
        if(diffDays === 0 && task.reminderStage !== "today") {

            sendNotification(
                `⚠ "${task.title}" is due TODAY`
            );

            task.reminderStage = "today";
        }

        updatedTasks.push(task);
    });

    tasks = updatedTasks;
    saveTasks();
    renderTasks();
}

/* NOTIFICATION */

function sendNotification(message){

notificationSound.play().catch(()=>{});

if(Notification.permission==="granted"){
new Notification("Task Reminder",{body:message});
}

showPopup(message);
}

/* MOVE */

function moveTask(id,status){
tasks=tasks.map(t=>t.id===id?{...t,status}:t);
saveTasks();
renderTasks();
}

/* DELETE */

function deleteTask(id){
tasks=tasks.filter(t=>t.id!==id);
saveTasks();
renderTasks();
}

/* RENDER + SORT */

function renderTasks(){

["todo","progress","done"].forEach(c=>{
document.getElementById(c).innerHTML="";
});

const sorted = [...tasks].sort((a, b) => {

    // 1️⃣ Sort by Due Date FIRST
    const dateDiff =
        new Date(a.date) - new Date(b.date);

    if (dateDiff !== 0) return dateDiff;

    // 2️⃣ If same date → sort by Priority
    return (
        getPriorityValue(a.priority) -
        getPriorityValue(b.priority)
    );
});
sorted.forEach(task=>{

const div=document.createElement("div");
div.className="task";

div.innerHTML=`
<div class="task-title">${task.title}</div>
<div class="task-date">Due: ${task.date}</div>
<span class="priority ${task.priority}">
${task.priority}
</span>

<div class="task-actions">

${task.status!=="todo"
?`<button onclick="moveTask(${task.id},'todo')">To-Do</button>`:""}

${task.status!=="progress"
?`<button onclick="moveTask(${task.id},'progress')">Progress</button>`:""}

${task.status!=="done"
?`<button onclick="moveTask(${task.id},'done')">Done</button>`:""}

<button onclick="deleteTask(${task.id})">
Delete
</button>

</div>
`;

document.getElementById(task.status)
.appendChild(div);

});
}

/* POPUP */

function showPopup(msg){
popupMessage.innerText=msg;
popup.classList.remove("hidden");
}

function closePopup(){
popup.classList.add("hidden");
}

/* INIT */

if(Notification.permission!=="granted"){
Notification.requestPermission();
}

renderTasks();
checkDeadlines();

setInterval(checkDeadlines,60*60*1000);