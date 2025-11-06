/**
 * КЛИЕНТСКАЯ ЧАСТЬ ПРИЛОЖЕНИЯ TASKFLOW
 * Управление интерфейсом, взаимодействие с API и обработка пользовательских событий
 */

class TaskManager {
    constructor() {
        // Базовый URL для API запросов
        this.apiBaseUrl = '/api';
        // Текущий активный фильтр
        this.currentFilter = 'all';
        // Массив задач
        this.tasks = [];
        // Статус подключения к серверу
        this.isOnline = false;
        
        console.log('🎮 Инициализация клиентского приложения TaskFlow...');
        
        // Запускаем приложение
        this.init();
    }

    /**
     * ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ
     * Настройка всех обработчиков событий и загрузка начальных данных
     */
    async init() {
        try {
            console.log('⚙️ Начинаем настройку приложения...');
            
            // 1. Настраиваем обработчики событий
            this.setupEventListeners();
            
            // 2. Обновляем год в футере
            this.updateCurrentYear();
            
            // 3. Проверяем статус сервера
            await this.checkServerStatus();
            
            // 4. Загружаем задачи с сервера
            await this.loadTasks();
            
            // 5. Настраиваем автоматические обновления
            this.setupRealTimeUpdates();
            
            console.log('✅ Приложение успешно инициализировано и готово к работе!');
            
        } catch (error) {
            console.error('❌ Критическая ошибка при инициализации приложения:', error);
            this.showError('Не удалось загрузить приложение. Пожалуйста, обновите страницу.');
        }
    }

    /**
     * НАСТРОЙКА ОБРАБОТЧИКОВ СОБЫТИЙ
     * Привязываем события DOM элементов к методам класса
     */
    setupEventListeners() {
        console.log('🎯 Настраиваем обработчики событий...');
        
        // ===== ФОРМА ДОБАВЛЕНИЯ ЗАДАЧИ =====
        const taskForm = document.getElementById('taskForm');
        if (taskForm) {
            taskForm.addEventListener('submit', (e) => {
                e.preventDefault(); // Предотвращаем стандартную отправку формы
                this.addTask();
            });
            console.log('✅ Обработчик формы добавления задачи настроен');
        }

        // ===== ФОРМА РЕДАКТИРОВАНИЯ ЗАДАЧИ =====
        const editForm = document.getElementById('editForm');
        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateTask();
            });
            console.log('✅ Обработчик формы редактирования задачи настроен');
        }

        // ===== КНОПКИ ФИЛЬТРОВ =====
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                console.log(`🎛️ Пользователь выбрал фильтр: ${filter}`);
                this.setFilter(filter);
            });
        });
        console.log('✅ Обработчики кнопок фильтров настроены');

        // ===== КНОПКИ УПРАВЛЕНИЯ =====
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                console.log('🔄 Пользователь запросил ручное обновление списка задач');
                this.loadTasks();
            });
        }

        const clearCompletedBtn = document.getElementById('clearCompletedBtn');
        if (clearCompletedBtn) {
            clearCompletedBtn.addEventListener('click', () => {
                console.log('🗑️ Пользователь запросил очистку выполненных задач');
                this.clearCompletedTasks();
            });
        }

        // ===== МОДАЛЬНОЕ ОКНО РЕДАКТИРОВАНИЯ =====
        const closeModalBtn = document.getElementById('closeModal');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => this.closeModal());
        }

        const cancelEditBtn = document.getElementById('cancelEdit');
        if (cancelEditBtn) {
            cancelEditBtn.addEventListener('click', () => this.closeModal());
        }

        // Закрытие модального окна при клике на затемненную область
        const modal = document.getElementById('editModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        }

        // ===== СЧЕТЧИКИ СИМВОЛОВ ДЛЯ ПОЛЕЙ ВВОДА =====
        this.setupCharCounters();
        
        console.log('🎉 Все обработчики событий успешно настроены');
    }

    /**
     * НАСТРОЙКА СЧЕТЧИКОВ СИМВОЛОВ
     * Отслеживание количества введенных символов в полях формы
     */
    setupCharCounters() {
        console.log('🔢 Настраиваем счетчики символов...');
        
        const titleInput = document.getElementById('taskTitle');
        const descInput = document.getElementById('taskDescription');
        const editTitleInput = document.getElementById('editTaskTitle');
        const editDescInput = document.getElementById('editTaskDescription');

        // Обработчики для основной формы
        if (titleInput) {
            titleInput.addEventListener('input', (e) => {
                this.updateCharCount('titleCharCount', e.target.value.length, 255);
            });
        }

        if (descInput) {
            descInput.addEventListener('input', (e) => {
                this.updateCharCount('descCharCount', e.target.value.length, 1000);
            });
        }

        // Обработчики для формы редактирования
        if (editTitleInput) {
            editTitleInput.addEventListener('input', (e) => {
                this.updateCharCount('editTitleCharCount', e.target.value.length, 255);
            });
        }

        if (editDescInput) {
            editDescInput.addEventListener('input', (e) => {
                this.updateCharCount('editDescCharCount', e.target.value.length, 1000);
            });
        }

        console.log('✅ Счетчики символов настроены');
    }

    /**
     * ОБНОВЛЕНИЕ СЧЕТЧИКА СИМВОЛОВ
     * Визуальное отображение оставшихся символов с цветовой индикацией
     */
    updateCharCount(elementId, currentLength, maxLength) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        // Обновляем текст счетчика
        element.textContent = `${currentLength}/${maxLength}`;
        
        // Меняем цвет в зависимости от заполненности
        if (currentLength > maxLength * 0.9) {
            element.style.color = '#ef4444'; // Красный - почти достигнут лимит
        } else if (currentLength > maxLength * 0.7) {
            element.style.color = '#f59e0b'; // Оранжевый - много символов
        } else {
            element.style.color = '#94a3b8'; // Серый - нормально
        }
    }

    /**
     * ОБНОВЛЕНИЕ ТЕКУЩЕГО ГОДА В ФУТЕРЕ
     */
    updateCurrentYear() {
        const yearElement = document.getElementById('currentYear');
        if (yearElement) {
            const currentYear = new Date().getFullYear();
            yearElement.textContent = currentYear;
            console.log(`📅 Установлен текущий год в футере: ${currentYear}`);
        }
    }

    /**
     * ПРОВЕРКА СТАТУСА СЕРВЕРА
     * Проверяет доступность серверного API с помощью HEAD запроса
     */
    async checkServerStatus() {
        try {
            console.log('🔍 Проверяем статус сервера...');
            
            // Используем HEAD запрос для проверки доступности (быстрее чем GET)
            const response = await fetch(`${this.apiBaseUrl}/tasks`, {
                method: 'HEAD',
                // Таймаут 5 секунд
                signal: AbortSignal.timeout(5000)
            });
            
            this.setOnlineStatus(true);
            console.log('✅ Сервер доступен и отвечает');
            
        } catch (error) {
            this.setOnlineStatus(false);
            console.warn('⚠️ Сервер недоступен:', error.message);
        }
    }

    /**
     * УСТАНОВКА СТАТУСА ПОДКЛЮЧЕНИЯ
     * Визуальное отображение статуса сервера в интерфейсе
     */
    setOnlineStatus(online) {
        this.isOnline = online;
        const statusElement = document.getElementById('serverStatus');
        
        if (!statusElement) return;
        
        if (online) {
            statusElement.textContent = '✅ Сервер online';
            statusElement.className = 'status-online';
        } else {
            statusElement.textContent = '❌ Сервер offline';
            statusElement.className = 'status-offline';
        }
        
        console.log(`📡 Статус подключения к серверу: ${online ? 'online' : 'offline'}`);
    }

    /**
     * ВЫПОЛНЕНИЕ API ЗАПРОСОВ
     * Универсальный метод для работы с API (обертка над fetch)
     */
    async apiCall(endpoint, options = {}) {
        const startTime = Date.now(); // Для измерения времени выполнения
        
        try {
            console.log(`🌐 Выполняем API запрос: ${options.method || 'GET'} ${endpoint}`);
            
            const response = await fetch(`${this.apiBaseUrl}${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            const responseTime = Date.now() - startTime;
            
            // Проверяем HTTP статус ответа
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            console.log(`✅ API запрос выполнен успешно: ${endpoint} (${responseTime}ms)`);
            this.setOnlineStatus(true);
            
            return data;
            
        } catch (error) {
            const responseTime = Date.now() - startTime;
            console.error(`❌ Ошибка API запроса: ${endpoint} (${responseTime}ms)`, error);
            this.setOnlineStatus(false);
            throw error;
        }
    }

    /**
     * ЗАГРУЗКА ЗАДАЧ С СЕРВЕРА
     * Получает список задач и обновляет интерфейс
     */
    async loadTasks() {
        console.log('📥 Начинаем загрузку задач с сервера...');
        this.showLoading();
        
        try {
            // Выполняем API запрос для получения задач
            const data = await this.apiCall('/tasks');
            this.tasks = data.data;
            
            // Обновляем интерфейс с полученными задачами
            this.renderTasks();
            
            // Обновляем статистику
            await this.updateStats();
            
            console.log(`✅ Задачи успешно загружены. Получено ${this.tasks.length} задач`);
            
        } catch (error) {
            console.error('❌ Ошибка загрузки задач:', error);
            this.showError('Не удалось загрузить задачи. Проверьте подключение к серверу.');
            
        } finally {
            // Всегда скрываем индикатор загрузки, даже при ошибке
            this.hideLoading();
        }
    }

    /**
     * ДОБАВЛЕНИЕ НОВОЙ ЗАДАЧИ
     * Обработка формы добавления задачи и отправка данных на сервер
     */
    async addTask() {
        const form = document.getElementById('taskForm');
        const submitBtn = document.getElementById('submitBtn');
        const titleInput = document.getElementById('taskTitle');
        const descriptionInput = document.getElementById('taskDescription');

        // Получаем и очищаем значения из формы
        const title = titleInput.value.trim();
        const description = descriptionInput.value.trim();

        console.log('📝 Пользователь пытается добавить новую задачу:', { 
            title: title.substring(0, 50) + (title.length > 50 ? '...' : ''),
            descriptionLength: description.length 
        });

        // ВАЛИДАЦИЯ ДАННЫХ
        if (!title) {
            this.showError('Пожалуйста, введите название задачи');
            titleInput.focus(); // Переводим фокус на поле с ошибкой
            return;
        }

        // Блокируем форму на время отправки данных
        this.setFormLoading(true, submitBtn);

        try {
            // Отправляем POST запрос на сервер для создания задачи
            await this.apiCall('/tasks', {
                method: 'POST',
                body: JSON.stringify({ 
                    title: title,
                    description: description 
                })
            });

            // УСПЕШНОЕ СОЗДАНИЕ ЗАДАЧИ
            
            // Очищаем форму
            form.reset();
            this.updateCharCount('titleCharCount', 0, 255);
            this.updateCharCount('descCharCount', 0, 1000);
            
            // Перезагружаем список задач чтобы показать новую задачу
            await this.loadTasks();
            
            // Показываем уведомление об успехе
            this.showSuccess('Задача успешно добавлена! 🎉');
            
            console.log('✅ Новая задача успешно создана');
            
        } catch (error) {
            console.error('❌ Ошибка при добавлении задачи:', error);
            this.showError('Не удалось добавить задачу. Пожалуйста, попробуйте еще раз.');
            
        } finally {
            // Всегда разблокируем форму, даже при ошибке
            this.setFormLoading(false, submitBtn);
        }
    }

    /**
     * УПРАВЛЕНИЕ СОСТОЯНИЕМ ЗАГРУЗКИ ФОРМЫ
     * Визуальная индикация процесса отправки данных
     */
    setFormLoading(loading, submitBtn) {
        if (!submitBtn) return;
        
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoading = submitBtn.querySelector('.btn-loading');
        
        if (loading) {
            // Блокируем форму
            submitBtn.disabled = true;
            btnText.style.display = 'none';
            btnLoading.style.display = 'inline';
        } else {
            // Разблокируем форму
            submitBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
        }
    }

    /**
     * ПЕРЕКЛЮЧЕНИЕ СТАТУСА ВЫПОЛНЕНИЯ ЗАДАЧИ
     * Отмечает задачу как выполненную/невыполненную при клике на чекбокс
     */
    async toggleTask(taskId, completed) {
        console.log(`🔘 Пользователь переключает статус задачи ${taskId}: ${completed ? 'выполнена → активна' : 'активна → выполнена'}`);
        
        try {
            // Отправляем запрос на обновление статуса
            await this.apiCall(`/tasks/${taskId}`, {
                method: 'PUT',
                body: JSON.stringify({ completed: !completed })
            });

            // Перезагружаем задачи чтобы обновить интерфейс
            await this.loadTasks();
            
            console.log(`✅ Статус задачи ${taskId} успешно обновлен`);
            
        } catch (error) {
            console.error(`❌ Ошибка обновления статуса задачи ${taskId}:`, error);
            this.showError('Не удалось обновить статус задачи');
            
            // При ошибке перезагружаем задачи чтобы синхронизировать состояние
            await this.loadTasks();
        }
    }

    /**
     * УДАЛЕНИЕ ЗАДАЧИ
     * Удаляет задачу с подтверждением пользователя
     */
    async deleteTask(taskId) {
        console.log(`🗑️ Пользователь запросил удаление задачи ${taskId}`);
        
        // Запрашиваем подтверждение у пользователя
        if (!confirm('Вы уверены, что хотите удалить эту задачу?')) {
            console.log('❌ Удаление задачи отменено пользователем');
            return;
        }

        try {
            // Отправляем DELETE запрос
            await this.apiCall(`/tasks/${taskId}`, {
                method: 'DELETE'
            });

            // Перезагружаем список задач
            await this.loadTasks();
            
            // Показываем уведомление об успехе
            this.showSuccess('Задача успешно удалена! ✅');
            
            console.log(`✅ Задача ${taskId} успешно удалена`);
            
        } catch (error) {
            console.error(`❌ Ошибка удаления задачи ${taskId}:`, error);
            this.showError('Не удалось удалить задачу. Пожалуйста, попробуйте еще раз.');
        }
    }

    /**
     * ОТКРЫТИЕ МОДАЛЬНОГО ОКНА РЕДАКТИРОВАНИЯ
     * Заполняет форму данными выбранной задачи
     */
    openEditModal(taskId) {
        console.log(`✏️ Открываем модальное окно редактирования для задачи ${taskId}`);
        
        // Находим задачу в массиве
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) {
            console.error(`❌ Задача ${taskId} не найдена в локальном массиве`);
            this.showError('Задача не найдена');
            return;
        }

        // Заполняем форму редактирования данными задачи
        document.getElementById('editTaskId').value = task.id;
        document.getElementById('editTaskTitle').value = task.title;
        document.getElementById('editTaskDescription').value = task.description || '';
        document.getElementById('editTaskCompleted').checked = task.completed;

        // Обновляем счетчики символов
        this.updateCharCount('editTitleCharCount', task.title.length, 255);
        this.updateCharCount('editDescCharCount', (task.description || '').length, 1000);

        // Показываем модальное окно
        document.getElementById('editModal').style.display = 'flex';
        
        console.log('✅ Модальное окно редактирования открыто и заполнено данными');
    }

    /**
     * ОБНОВЛЕНИЕ ЗАДАЧИ
     * Обработка формы редактирования задачи и отправка изменений на сервер
     */
    async updateTask() {
        const taskId = parseInt(document.getElementById('editTaskId').value);
        const title = document.getElementById('editTaskTitle').value.trim();
        const description = document.getElementById('editTaskDescription').value.trim();
        const completed = document.getElementById('editTaskCompleted').checked;

        console.log(`💾 Пользователь сохраняет изменения задачи ${taskId}:`, { 
            title: title.substring(0, 50) + (title.length > 50 ? '...' : ''),
            descriptionLength: description.length,
            completed: completed 
        });

        // ВАЛИДАЦИЯ ДАННЫХ
        if (!title) {
            this.showError('Пожалуйста, введите название задачи');
            return;
        }

        try {
            // Отправляем PUT запрос на обновление задачи
            await this.apiCall(`/tasks/${taskId}`, {
                method: 'PUT',
                body: JSON.stringify({ 
                    title: title,
                    description: description,
                    completed: completed 
                })
            });

            // Закрываем модальное окно
            this.closeModal();
            
            // Перезагружаем задачи чтобы показать изменения
            await this.loadTasks();
            
            // Показываем уведомление об успехе
            this.showSuccess('Задача успешно обновлена! ✨');
            
            console.log(`✅ Задача ${taskId} успешно обновлена`);
            
        } catch (error) {
            console.error(`❌ Ошибка обновления задачи ${taskId}:`, error);
            this.showError('Не удалось обновить задачу. Пожалуйста, попробуйте еще раз.');
        }
    }

    /**
     * ЗАКРЫТИЕ МОДАЛЬНОГО ОКНА
     */
    closeModal() {
        document.getElementById('editModal').style.display = 'none';
        console.log('📭 Модальное окно редактирования закрыто');
    }

    /**
     * УДАЛЕНИЕ ВСЕХ ВЫПОЛНЕННЫХ ЗАДАЧ
     * Массовое удаление с подтверждением пользователя
     */
    async clearCompletedTasks() {
        // Подсчитываем количество выполненных задач
        const completedCount = this.tasks.filter(task => task.completed).length;
        
        console.log(`🧹 Пользователь запросил удаление ${completedCount} выполненных задач`);
        
        // Проверяем есть ли что удалять
        if (completedCount === 0) {
            this.showInfo('Нет выполненных задач для удаления');
            return;
        }

        // Запрашиваем подтверждение у пользователя
        if (!confirm(`Вы уверены, что хотите удалить ${completedCount} выполненных задач? Это действие нельзя отменить.`)) {
            console.log('❌ Удаление выполненных задач отменено пользователем');
            return;
        }

        try {
            // Отправляем DELETE запрос без ID (удаляет все выполненные)
            await this.apiCall('/tasks', {
                method: 'DELETE'
            });

            // Перезагружаем список задач
            await this.loadTasks();
            
            // Показываем уведомление об успехе
            this.showSuccess(`Удалено ${completedCount} выполненных задач! 🧹`);
            
            console.log(`✅ Успешно удалено ${completedCount} выполненных задач`);
            
        } catch (error) {
            console.error('❌ Ошибка удаления выполненных задач:', error);
            this.showError('Не удалось удалить выполненные задачи. Пожалуйста, попробуйте еще раз.');
        }
    }

    /**
     * УСТАНОВКА АКТИВНОГО ФИЛЬТРА
     * Фильтрация отображаемых задач по статусу выполнения
     */
    setFilter(filter) {
        console.log(`🎛️ Устанавливаем фильтр отображения: ${filter}`);
        this.currentFilter = filter;
        
        // Обновляем визуальное состояние кнопок фильтров
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeFilterBtn = document.querySelector(`[data-filter="${filter}"]`);
        if (activeFilterBtn) {
            activeFilterBtn.classList.add('active');
        }
        
        // Перерисовываем задачи с учетом нового фильтра
        this.renderTasks();
    }

    /**
     * ОТОБРАЖЕНИЕ СПИСКА ЗАДАЧ
     * Рендеринг задач в соответствии с текущим фильтром
     */
    renderTasks() {
        const container = document.getElementById('tasksContainer');
        const emptyState = document.getElementById('emptyState');
        const loadingIndicator = document.getElementById('loadingIndicator');

        if (!container || !emptyState || !loadingIndicator) return;

        // Скрываем индикатор загрузки (если он был показан)
        loadingIndicator.style.display = 'none';

        // ФИЛЬТРАЦИЯ ЗАДАЧ В СООТВЕТСТВИИ С ВЫБРАННЫМ ФИЛЬТРОМ
        let filteredTasks = this.tasks;
        if (this.currentFilter === 'active') {
            filteredTasks = this.tasks.filter(task => !task.completed);
        } else if (this.currentFilter === 'completed') {
            filteredTasks = this.tasks.filter(task => task.completed);
        }

        console.log(`👁️ Отображаем ${filteredTasks.length} задач (фильтр: ${this.currentFilter})`);

        // ПРОВЕРЯЕМ ЕСТЬ ЛИ ЗАДАЧИ ДЛЯ ОТОБРАЖЕНИЯ
        if (filteredTasks.length === 0) {
            container.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        // ПОКАЗЫВАЕМ КОНТЕЙНЕР И СКРЫВАЕМ СОСТОЯНИЕ "ПУСТО"
        container.style.display = 'block';
        emptyState.style.display = 'none';

        // ГЕНЕРИРУЕМ HTML ДЛЯ КАЖДОЙ ЗАДАЧИ
        container.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    onchange="app.toggleTask(${task.id}, ${task.completed})"
                    title="${task.completed ? 'Отметить как активную' : 'Отметить как выполненную'}"
                >
                <div class="task-content">
                    <h3>${this.escapeHtml(task.title)}</h3>
                    ${task.description ? `<p>${this.escapeHtml(task.description)}</p>` : ''}
                    <div class="task-meta">
                        <span title="Дата создания">📅 ${this.formatDate(task.created_at)}</span>
                        ${task.updated_at !== task.created_at ? 
                            `<span title="Дата последнего обновления">✏️ ${this.formatDate(task.updated_at)}</span>` : ''}
                        <span>🆔 #${task.id}</span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn-edit" onclick="app.openEditModal(${task.id})" title="Редактировать задачу">
                        ✏️ Редактировать
                    </button>
                    <button class="btn-delete" onclick="app.deleteTask(${task.id})" title="Удалить задачу">
                        🗑️ Удалить
                    </button>
                </div>
            </div>
        `).join('');
    }

    /**
     * ОБНОВЛЕНИЕ СТАТИСТИКИ
     * Получение и отображение статистики по задачам
     */
    async updateStats() {
        try {
            console.log('📊 Обновляем статистику...');
            const data = await this.apiCall('/stats');
            const stats = data.data;

            // Обновляем элементы статистики в интерфейсе
            const totalElement = document.getElementById('totalTasks');
            const activeElement = document.getElementById('activeTasks');
            const completedElement = document.getElementById('completedTasks');

            if (totalElement) totalElement.textContent = stats.total;
            if (activeElement) activeElement.textContent = stats.active;
            if (completedElement) completedElement.textContent = stats.completed;

            console.log('✅ Статистика обновлена:', stats);
            
        } catch (error) {
            console.error('❌ Ошибка загрузки статистики:', error);
            // Не показываем ошибку пользователю, т.к. это не критично
        }
    }

    /**
     * ФОРМАТИРОВАНИЕ ДАТЫ
     * Преобразование даты из ISO формата в удобочитаемый вид
     */
    formatDate(dateString) {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('ru-RU', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            console.error('❌ Ошибка форматирования даты:', error);
            return 'неизвестно';
        }
    }

    /**
     * ЭКРАНИРОВАНИЕ HTML СИМВОЛОВ
     * Защита от XSS атак (Cross-Site Scripting)
     */
    escapeHtml(text) {
        if (!text) return '';
        
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * ПОКАЗ ИНДИКАТОРА ЗАГРУЗКИ
     */
    showLoading() {
        const loadingIndicator = document.getElementById('loadingIndicator');
        const container = document.getElementById('tasksContainer');
        const emptyState = document.getElementById('emptyState');

        if (loadingIndicator) loadingIndicator.style.display = 'flex';
        if (container) container.style.display = 'none';
        if (emptyState) emptyState.style.display = 'none';
    }

    /**
     * СКРЫТИЕ ИНДИКАТОРА ЗАГРУЗКИ
     */
    hideLoading() {
        const loadingIndicator = document.getElementById('loadingIndicator');
        if (loadingIndicator) loadingIndicator.style.display = 'none';
    }

    /**
     * СОЗДАНИЕ И ПОКАЗ УВЕДОМЛЕНИЯ
     * Универсальный метод для показа всплывающих уведомлений
     */
    showNotification(message, type = 'info') {
        console.log(`💬 Показываем уведомление [${type}]: ${message}`);
        
        // Создаем элемент уведомления
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()" title="Закрыть уведомление">&times;</button>
        `;

        // Добавляем стили для уведомления если их еще нет
        this.ensureNotificationStyles();

        // Добавляем уведомление на страницу
        document.body.appendChild(notification);

        // Автоматическое удаление через 5 секунд
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    /**
     * ОБЕСПЕЧЕНИЕ НАЛИЧИЯ СТИЛЕЙ ДЛЯ УВЕДОМЛЕНИЙ
     * Динамическое добавление CSS если нужно
     */
    ensureNotificationStyles() {
        // Если стили уже добавлены - выходим
        if (document.querySelector('#notification-styles')) return;

        // Создаем элемент style с CSS для уведомлений
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 25px;
                right: 25px;
                padding: 1rem 1.5rem;
                border-radius: 8px;
                color: white;
                font-weight: 600;
                box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
                z-index: 1001;
                display: flex;
                align-items: center;
                gap: 1rem;
                max-width: 400px;
                animation: slideInRight 0.3s ease;
            }
            
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(100%);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            .notification-success { 
                background: #10b981; /* Зеленый */
            }
            
            .notification-error { 
                background: #ef4444; /* Красный */
            }
            
            .notification-info { 
                background: #3b82f6; /* Синий */
            }
            
            .notification button {
                background: none;
                border: none;
                color: white;
                font-size: 1.3rem;
                cursor: pointer;
                padding: 0;
                width: 25px;
                height: 25px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
            }
            
            .notification button:hover {
                background: rgba(255, 255, 255, 0.2);
            }
        `;

        // Добавляем стили в head документа
        document.head.appendChild(styles);
    }

    /**
     * НАСТРОЙКА АВТОМАТИЧЕСКИХ ОБНОВЛЕНИЙ
     * Периодическая проверка статуса сервера и обновление данных
     */
    setupRealTimeUpdates() {
        console.log('⏰ Настраиваем автоматические обновления...');
        
        // Обновляем статистику каждые 30 секунд (если сервер онлайн)
        setInterval(() => {
            if (this.isOnline) {
                this.updateStats();
            }
        }, 30000);

        // Проверяем статус сервера каждые 15 секунд
        setInterval(() => {
            this.checkServerStatus();
        }, 15000);

        console.log('✅ Автоматические обновления настроены');
    }

    // ===== КОРОТКИЕ МЕТОДЫ ДЛЯ РАЗНЫХ ТИПОВ УВЕДОМЛЕНИЙ =====
    
    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showInfo(message) {
        this.showNotification(message, 'info');
    }
}

// ==================== ЗАПУСК ПРИЛОЖЕНИЯ ====================

// Создаем глобальную переменную для доступа к приложению из консоли браузера
let app;

// Запускаем приложение после полной загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎬 Запускаем приложение TaskFlow...');
    app = new TaskManager();
});

// Делаем приложение доступным глобально для обработчиков событий в HTML
window.app = app;