document.addEventListener("DOMContentLoaded", function () {
    const STORAGE_KEY = 'todo-tasks';

    function saveTasks() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    function loadTasks() {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    }

    const tasksList = document.getElementById("todo-list")
    const addTaskButton = document.getElementById("add_btn")

    const modal = document.getElementById('add-modal');
    const modalInput = document.getElementById('modal-input');
    const modalSave = document.getElementById('modal-save');
    const modalCancel = document.getElementById('modal-cancel');

    const searchInput = document.getElementById('todo-input');
    let filterText = '';
    searchInput.addEventListener('input', () => {
        filterText = searchInput.value.trim().toLowerCase();
        renderTasks();
    });
    let filterStatus = 'all'

    let tasks = loadTasks();
    if (tasks.length === 0) tasks = [{id: 1, text: 'Пример 1', completed: false}]

    renderTasks();
    addTaskButton.addEventListener('click', () => {
        modal.classList.remove('hidden');
        modalInput.value = '';
        modalInput.focus();
    });

    function closeModal() {
        modal.classList.add('hidden');
    }

    modal.addEventListener('click', e => {
        if (!e.target.closest('.modal-content')) {
            closeModal();
        }
    })

    modalCancel.addEventListener('click', closeModal);

    modalSave.addEventListener('click', () => {
        const text = modalInput.value.trim();
        if (!text) return;
        tasks.push({id: Date.now(), text, completed: false});
        saveTasks();
        renderTasks();
        closeModal();
    });


    modalInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') modalSave.click();
    });


    const filterToggle = document.getElementById('filter-toggle');
    const filterOptions = document.querySelector('.filter-options');


    filterToggle.addEventListener('click', () => {
        const expanded = filterOptions.classList.toggle('hidden');
        filterToggle.setAttribute('aria-expanded', String(!expanded));
    });

    filterOptions.addEventListener('click', e => {
        const btn = e.target.closest('button[data-filter]');
        if (!btn) return;

        document.querySelector('.filter-toggle-text').textContent = btn.textContent;
        filterStatus = btn.dataset.filter;
        renderTasks();

        filterOptions.classList.add('hidden');
        filterToggle.setAttribute('aria-expanded', 'false');
    });

    document.addEventListener('click', e => {
        if (!e.target.closest('.filter-dropdown')) {
            filterOptions.classList.add('hidden');
        }
    });
    tasksList.addEventListener('click', e => {
        const li = e.target.closest('li');
        if (!li) return;
        const taskId = Number(li.dataset.id);
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        if (e.target.classList.contains('task-cb')) {
            task.completed = e.target.checked;
            saveTasks();
            renderTasks();
            return;
        }

        const delBtn = e.target.closest('.delete-btn');
        const editBtn = e.target.closest('.edit-btn');

        if (delBtn) {
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasks();
            renderTasks();
            return;
        }

        if (editBtn) {
            startEdit(li);
        }
    });

    function startEdit(li) {
        const span = li.querySelector('.text');
        const currentText = span.textContent;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'edit-input';
        input.value = currentText;
        span.replaceWith(input);
        input.focus();
        input.setSelectionRange(0, currentText.length);

        const save = () => {
            const newText = input.value.trim() || currentText;
            const taskId = Number(li.dataset.id);
            const task = tasks.find(t => t.id === taskId);
            task.text = newText;
            saveTasks();
            renderTasks();
        };

        input.addEventListener('blur', save);
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') save();
            if (e.key === 'Escape') renderTasks();
        });
    }

    renderTasks()

    function renderTasks() {
        const filtered = tasks
            .filter(t => t.text.toLowerCase().includes(filterText))
            .filter(t => {
                if (filterStatus === 'completed') return t.completed;
                if (filterStatus === 'uncompleted') return !t.completed;
                return true;
            });
        tasksList.innerHTML = filtered.map(task => `
    <li  data-id="${task.id}">
     <input type="checkbox" class="task-cb" ${task.completed ? 'checked' : ''}>
      <span class="text${task.completed ? 'completed' : ''}">${task.text}</span>
       <div class="icons">
      <button class="edit-btn" title="Edit">
      <img src="/img/editIcon.svg" alt="">
        </button>
      <button class="delete-btn">
          <img src="/img/trashIcon.svg" alt="">
        </button>
       </div>
    </li>`).join('');
        document.getElementById('no-match').classList.toggle('hidden', filtered.length > 0);
    }

})
