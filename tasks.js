
/* =====================================
   TASK MANAGEMENT PROJECT
   Independent localStorage keys
===================================== */

const SCHEDULE_KEY = "taskManagementSchedule_v1";
const ADDITIONAL_KEY = "taskManagementAdditionalTasks_v1";
const RECORDS_KEY = "taskManagementDailyRecords_v1";


/* =====================================
   GET DATA FROM LOCAL STORAGE
===================================== */

function getData(key, defaultValue) {
    try {
        const savedData = localStorage.getItem(key);

        if (savedData === null) {
            return defaultValue;
        }

        return JSON.parse(savedData);

    } catch (error) {
        console.error("Unable to read saved data:", error);
        return defaultValue;
    }
}


function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}


/* =====================================
   DEFAULT DATA
===================================== */

const defaultSchedule = [
    {
        id: 1,
        name: "Java Practice",
        description: "Practice Java programming",
        startTime: "09:00",
        endTime: "10:00"
    },
    {
        id: 2,
        name: "DSA Practice",
        description: "Practice data structures and algorithms",
        startTime: "10:00",
        endTime: "11:00"
    },
    {
        id: 3,
        name: "Web Development",
        description: "Learn HTML, CSS and JavaScript",
        startTime: "11:00",
        endTime: "12:00"
    }
];


const defaultAdditionalTasks = [
    {
        id: 101,
        name: "Complete Assignment",
        description: "Finish college assignment",
        category: "College Work",
        completed: false
    },
    {
        id: 102,
        name: "Read a Chapter",
        description: "Read a chapter from a technical book",
        category: "Personal Learning",
        completed: false
    },
    {
        id: 103,
        name: "Prepare Notes",
        description: "Prepare RDBMS notes",
        category: "Study",
        completed: false
    }
];


/* =====================================
   APPLICATION DATA
===================================== */

let schedule = getData(SCHEDULE_KEY, defaultSchedule);
let additionalTasks = getData(ADDITIONAL_KEY, defaultAdditionalTasks);
let dailyRecords = getData(RECORDS_KEY, {});


let currentDateKey = getTodayKey();


/* =====================================
   DATE FUNCTIONS
===================================== */

function getTodayKey() {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function updateCurrentDate() {

    const today = new Date();

    document.getElementById("currentDate").textContent =
        today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}


/* =====================================
   DAILY RECORD MANAGEMENT
===================================== */

function getTodayRecord() {

    const today = getTodayKey();

    if (!dailyRecords[today]) {

        dailyRecords[today] = {
            activities: schedule.map(activity => ({ ...activity })),
            completedIds: []
        };

        saveData(RECORDS_KEY, dailyRecords);
    }

    return dailyRecords[today];
}


function updateDailyRecord() {

    const today = getTodayKey();

    const record = getTodayRecord();

    record.activities = schedule.map(activity => ({ ...activity }));

    saveData(RECORDS_KEY, dailyRecords);
}


function getTodayActivities() {

    const record = getTodayRecord();

    return record.activities;
}


/* =====================================
   STATUS MANAGEMENT
===================================== */

function getActivityStatus(activity, completedIds) {

    if (completedIds.includes(activity.id)) {
        return "Completed";
    }

    const now = new Date();

    const currentMinutes =
        now.getHours() * 60 + now.getMinutes();

    const [startHour, startMinute] = activity.startTime.split(":").map(Number);
    const [endHour, endMinute] = activity.endTime.split(":").map(Number);

    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;

    if (currentMinutes >= endMinutes) {
        return "Missed";
    }

    return "Pending";
}


function getAdditionalStatus(task) {

    return task.completed ? "Completed" : "Pending";
}


/* =====================================
   RENDER SCHEDULED ACTIVITIES
===================================== */

function renderScheduledActivities() {

    const scheduledList = document.getElementById("scheduledList");

    const record = getTodayRecord();

    const activities = record.activities;

    scheduledList.innerHTML = "";

    if (activities.length === 0) {

        scheduledList.innerHTML =
            `<p class="empty-message">No scheduled activities yet.</p>`;

        return;
    }

    activities.forEach(activity => {

        const status = getActivityStatus(activity, record.completedIds);

        const row = document.createElement("div");
        row.className = "task-row";

        const info = document.createElement("div");
        info.className = "task-info";

        const name = document.createElement("h3");
        name.textContent = activity.name;

        const description = document.createElement("p");
        description.textContent = activity.description || "No description";

        const time = document.createElement("p");
        time.textContent =
            `${formatTime(activity.startTime)} - ${formatTime(activity.endTime)}`;

        info.append(name, description, time);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const statusElement = document.createElement("span");
        statusElement.className = `status ${status.toLowerCase()}`;
        statusElement.textContent = status;

        actions.appendChild(statusElement);

        if (status !== "Completed" && status !== "Missed") {

            const completeButton = createButton(
                "Complete",
                "action-button complete-button",
                () => completeActivity(activity.id)
            );

            actions.appendChild(completeButton);
        }

        const editButton = createButton(
            "Edit",
            "action-button",
            () => openActivityForm(activity)
        );

        const deleteButton = createButton(
            "Delete",
            "action-button delete-button",
            () => deleteActivity(activity.id)
        );

        actions.append(editButton, deleteButton);

        row.append(info, actions);

        scheduledList.appendChild(row);
    });
}


/* =====================================
   RENDER ADDITIONAL TASKS
===================================== */

function renderAdditionalTasks() {

    const additionalList = document.getElementById("additionalList");

    additionalList.innerHTML = "";

    if (additionalTasks.length === 0) {

        additionalList.innerHTML =
            `<p class="empty-message">No additional tasks yet.</p>`;

        return;
    }

    additionalTasks.forEach(task => {

        const status = getAdditionalStatus(task);

        const row = document.createElement("div");
        row.className = "task-row";

        const info = document.createElement("div");
        info.className = "task-info";

        const name = document.createElement("h3");
        name.textContent = task.name;

        const description = document.createElement("p");
        description.textContent = task.description || "No description";

        const category = document.createElement("p");
        category.textContent = `Category: ${task.category}`;

        info.append(name, description, category);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const statusElement = document.createElement("span");
        statusElement.className = `status ${status.toLowerCase()}`;
        statusElement.textContent = status;

        actions.appendChild(statusElement);

        if (!task.completed) {

            const completeButton = createButton(
                "Complete",
                "action-button complete-button",
                () => completeAdditionalTask(task.id)
            );

            actions.appendChild(completeButton);
        }

        const editButton = createButton(
            "Edit",
            "action-button",
            () => openAdditionalForm(task)
        );

        const deleteButton = createButton(
            "Delete",
            "action-button delete-button",
            () => deleteAdditionalTask(task.id)
        );

        actions.append(editButton, deleteButton);

        row.append(info, actions);

        additionalList.appendChild(row);
    });
}


/* =====================================
   CREATE BUTTON
===================================== */

function createButton(text, className, callback) {

    const button = document.createElement("button");

    button.textContent = text;
    button.className = className;
    button.type = "button";

    button.addEventListener("click", callback);

    return button;
}


/* =====================================
   FORMAT TIME
===================================== */

function formatTime(time) {

    const [hours, minutes] = time.split(":");

    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
}


/* =====================================
   COMPLETE SCHEDULED ACTIVITY
===================================== */

function completeActivity(id) {

    const record = getTodayRecord();

    const activity = record.activities.find(item => item.id === id);

    if (!activity) return;

    if (!record.completedIds.includes(id)) {

        record.completedIds.push(id);

        saveData(RECORDS_KEY, dailyRecords);
    }

    renderAll();
}


/* =====================================
   COMPLETE ADDITIONAL TASK
===================================== */

function completeAdditionalTask(id) {

    const task = additionalTasks.find(item => item.id === id);

    if (!task) return;

    task.completed = true;

    saveData(ADDITIONAL_KEY, additionalTasks);

    renderAll();
}


/* =====================================
   DELETE SCHEDULED ACTIVITY
===================================== */

function deleteActivity(id) {

    if (!confirm("Are you sure you want to delete this activity?")) {
        return;
    }

    schedule = schedule.filter(activity => activity.id !== id);

    saveData(SCHEDULE_KEY, schedule);

    const today = getTodayKey();
    const record = getTodayRecord();

    record.activities = record.activities.filter(activity => activity.id !== id);
    record.completedIds = record.completedIds.filter(itemId => itemId !== id);

    saveData(RECORDS_KEY, dailyRecords);

    renderAll();
}


/* =====================================
   DELETE ADDITIONAL TASK
===================================== */

function deleteAdditionalTask(id) {

    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    additionalTasks = additionalTasks.filter(task => task.id !== id);

    saveData(ADDITIONAL_KEY, additionalTasks);

    renderAll();
}


/* =====================================
   ACTIVITY FORM
===================================== */

function openActivityForm(activity = null) {

    const isEditing = activity !== null;

    const modal = document.createElement("div");
    modal.className = "activity-modal";

    modal.innerHTML = `
        <div class="modal-content">

            <h2>${isEditing ? "Edit Activity" : "Add Activity"}</h2>

            <form class="activity-form">

                <div class="form-group">
                    <label for="taskName">Activity Name</label>
                    <input
                        type="text"
                        id="taskName"
                        value="${escapeHTML(activity?.name || "")}"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="taskDescription">Description</label>
                    <textarea id="taskDescription">${escapeHTML(activity?.description || "")}</textarea>
                </div>

                <div class="form-group">
                    <label for="startTime">Start Time</label>
                    <input
                        type="time"
                        id="startTime"
                        value="${activity?.startTime || ""}"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="endTime">End Time</label>
                    <input
                        type="time"
                        id="endTime"
                        value="${activity?.endTime || ""}"
                        required
                    >
                </div>

                <div class="form-buttons">
                    <button type="button" class="cancel-button">Cancel</button>
                    <button type="submit" class="save-button">
                        ${isEditing ? "Update" : "Save"}
                    </button>
                </div>

            </form>

        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector(".cancel-button").addEventListener("click", () => {
        modal.remove();
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            modal.remove();
        }
    });

    modal.querySelector(".activity-form").addEventListener("submit", event => {

        event.preventDefault();

        const name = modal.querySelector("#taskName").value.trim();
        const description = modal.querySelector("#taskDescription").value.trim();
        const startTime = modal.querySelector("#startTime").value;
        const endTime = modal.querySelector("#endTime").value;

        if (!name || !startTime || !endTime) {
            alert("Please fill in all required fields.");
            return;
        }

        if (startTime >= endTime) {
            alert("End time must be later than start time.");
            return;
        }

        if (isEditing) {

            schedule = schedule.map(item => {

                if (item.id === activity.id) {
                    return {
                        ...item,
                        name,
                        description,
                        startTime,
                        endTime
                    };
                }

                return item;
            });

        } else {

            const newActivity = {
                id: Date.now(),
                name,
                description,
                startTime,
                endTime
            };

            schedule.push(newActivity);
        }

        saveData(SCHEDULE_KEY, schedule);

        updateDailyRecord();

        modal.remove();

        renderAll();
    });
}


/* =====================================
   ADDITIONAL TASK FORM
===================================== */

function openAdditionalForm(task = null) {

    const isEditing = task !== null;

    const modal = document.createElement("div");
    modal.className = "activity-modal";

    modal.innerHTML = `
        <div class="modal-content">

            <h2>${isEditing ? "Edit Task" : "Add Additional Task"}</h2>

            <form class="activity-form">

                <div class="form-group">
                    <label for="taskName">Task Name</label>
                    <input
                        type="text"
                        id="taskName"
                        value="${escapeHTML(task?.name || "")}"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="taskDescription">Description</label>
                    <textarea id="taskDescription">${escapeHTML(task?.description || "")}</textarea>
                </div>

                <div class="form-group">
                    <label for="taskCategory">Category</label>
                    <select id="taskCategory" required>
                        <option value="College Work">College Work</option>
                        <option value="Personal Learning">Personal Learning</option>
                        <option value="Study">Study</option>
                        <option value="Personal">Personal</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                <div class="form-buttons">
                    <button type="button" class="cancel-button">Cancel</button>
                    <button type="submit" class="save-button">
                        ${isEditing ? "Update" : "Save"}
                    </button>
                </div>

            </form>

        </div>
    `;

    document.body.appendChild(modal);

    const categorySelect = modal.querySelector("#taskCategory");

    if (isEditing) {
        categorySelect.value = task.category;
    }

    modal.querySelector(".cancel-button").addEventListener("click", () => {
        modal.remove();
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            modal.remove();
        }
    });

    modal.querySelector(".activity-form").addEventListener("submit", event => {

        event.preventDefault();

        const name = modal.querySelector("#taskName").value.trim();
        const description = modal.querySelector("#taskDescription").value.trim();
        const category = categorySelect.value;

        if (!name) {
            alert("Please enter a task name.");
            return;
        }

        if (isEditing) {

            additionalTasks = additionalTasks.map(item => {

                if (item.id === task.id) {
                    return {
                        ...item,
                        name,
                        description,
                        category
                    };
                }

                return item;
            });

        } else {

            additionalTasks.push({
                id: Date.now(),
                name,
                description,
                category,
                completed: false
            });
        }

        saveData(ADDITIONAL_KEY, additionalTasks);

        modal.remove();

        renderAll();
    });
}


/* =====================================
   ESCAPE HTML
===================================== */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return characters[character];
    });
}


/* =====================================
   SUMMARY CALCULATION
===================================== */

function updateSummary() {

    const record = getTodayRecord();

    const activities = record.activities;

    let completed = 0;
    let pending = 0;
    let missed = 0;

    activities.forEach(activity => {

        const status = getActivityStatus(activity, record.completedIds);

        if (status === "Completed") completed++;
        else if (status === "Pending") pending++;
        else if (status === "Missed") missed++;
    });

    additionalTasks.forEach(task => {

        const status = getAdditionalStatus(task);

        if (status === "Completed") completed++;
        else pending++;
    });

    const total = activities.length + additionalTasks.length;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("missedTasks").textContent = missed;
}


/* =====================================
   RENDER EVERYTHING
===================================== */

function renderAll() {

    renderScheduledActivities();

    renderAdditionalTasks();

    updateSummary();
}


/* =====================================
   BUTTON EVENTS
===================================== */

document.getElementById("addActivityButton").addEventListener("click", () => {
    openActivityForm();
});

document.getElementById("addAdditionalButton").addEventListener("click", () => {
    openAdditionalForm();
});


/* =====================================
   INITIALIZE APPLICATION
===================================== */

function initializeApp() {

    updateCurrentDate();

    getTodayRecord();

    renderAll();
}

initializeApp();


/* =====================================
   REFRESH STATUS AUTOMATICALLY
===================================== */

setInterval(() => {

    if (getTodayKey() !== currentDateKey) {

        currentDateKey = getTodayKey();

        updateCurrentDate();
    }

    renderAll();

}, 30000);
