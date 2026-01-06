// ===================================
// FILE: script.js
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Variabel Global (DOM Elements)
    const taskInput = document.getElementById('task-input');
    const addTaskButton = document.getElementById('add-task-button');
    const taskList = document.getElementById('task-list');
    // GANTI: Menggunakan ID baru untuk status kosong (ikon)
    const emptyStateContent = document.getElementById('empty-state-content'); 
    const progressBar = document.getElementById('progress');
    const progressNumbers = document.getElementById('numbers');

    // Load tasks when the page loads
    loadTasksFromLocalStorage();

    // 2. Event Listeners Utama
    addTaskButton.addEventListener('click', (e) => {
        e.preventDefault(); 
        addTask();
    });

    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault(); 
            addTask();
        }
    });

    // 3. Fungsi Utility
    
    // a. Confetti (Menggunakan fungsi global dari library canvas-confetti)
    function confettiAnimation() {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });
    }

    // b. Toggle Empty State Content (menggunakan ID baru)
    function toggleEmptyState() {
        if (taskList.children.length === 0) {
            // Menggunakan emptyStateContent (ikon)
            emptyStateContent.style.display = 'block'; 
            taskList.parentElement.style.width = '50%';
        } else {
            // Menggunakan emptyStateContent (ikon)
            emptyStateContent.style.display = 'none';
            taskList.parentElement.style.width = '100%';
        }
    }

    // c. Update Progress Bar and Numbers
    function updateProgress(checkCompletion = true) {
        const totalTasks = taskList.children.length;
        const completedTasks = taskList.querySelectorAll('input[type="checkbox"]:checked').length;
        
        let percentage = 0;
        if (totalTasks > 0) {
            percentage = (completedTasks / totalTasks) * 100;
        }

        progressBar.style.width = `${percentage}%`;
        progressNumbers.textContent = `${completedTasks}/${totalTasks}`;

        if (checkCompletion && totalTasks > 0 && completedTasks === totalTasks) {
            confettiAnimation();
        }
        
        saveTasksToLocalStorage(); 
    }
    
    // 4. Fungsi CRUD dan DOM Manipulation

    // a. Add Task
    function addTask(text = taskInput.value.trim(), completed = false, checkCompletion = true) {
        if (text === '') {
            return; 
        }

        const li = document.createElement('li');
        
        li.innerHTML = `
            <input type="checkbox" ${completed ? 'checked' : ''}>
            <span>${text}</span>
            <div class="task-buttons">
                <button class="edit-btn"><i class="fas fa-pen"></i></button>
                <button class="delete-btn"><i class="fas fa-trash"></i></button>
            </div>
        `;
        
        if (completed) {
            li.classList.add('completed');
            const editButton = li.querySelector('.edit-btn');
            editButton.style.opacity = 0.5;
            editButton.style.pointerEvents = 'none';
        }

        // Checkbox Event (Toggle completion status)
        li.querySelector('input[type="checkbox"]').addEventListener('change', (e) => {
            const isChecked = e.target.checked;
            li.classList.toggle('completed', isChecked);
            
            const editButton = li.querySelector('.edit-btn');
            if (isChecked) {
                editButton.style.opacity = 0.5;
                editButton.style.pointerEvents = 'none';
            } else {
                editButton.style.opacity = 1;
                editButton.style.pointerEvents = 'auto';
            }
            updateProgress();
        });

        // Delete Button Event
        li.querySelector('.delete-btn').addEventListener('click', () => {
            li.remove();
            toggleEmptyState();
            updateProgress(false); 
            saveTasksToLocalStorage();
        });

        // Edit Button Event
        li.querySelector('.edit-btn').addEventListener('click', () => {
            const checkbox = li.querySelector('input[type="checkbox"]');
            
            if (!checkbox.checked) {
                taskInput.value = li.querySelector('span').textContent;
                li.remove(); 
                toggleEmptyState();
                updateProgress(false);
                saveTasksToLocalStorage(); 
            }
        });

        taskList.appendChild(li);
        taskInput.value = ''; 
        toggleEmptyState();
        updateProgress(checkCompletion);
        saveTasksToLocalStorage();
    }
    
    // 5. Local Storage (Persistence)

    // a. Save Tasks to Local Storage
    function saveTasksToLocalStorage() {
        const tasks = Array.from(taskList.children).map(li => {
            return {
                text: li.querySelector('span').textContent,
                completed: li.querySelector('input[type="checkbox"]').checked
            };
        });
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // b. Load Tasks from Local Storage
    function loadTasksFromLocalStorage() {
        const tasksJson = localStorage.getItem('tasks');
        const tasks = tasksJson ? JSON.parse(tasksJson) : [];
        
        tasks.forEach(task => {
            addTask(task.text, task.completed, false); 
        });

        toggleEmptyState();
        updateProgress(false);
    }
});