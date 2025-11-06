/**
 * МОДУЛЬ ДЛЯ РАБОТЫ С БАЗОЙ ДАННЫХ SQLite
 * Отвечает за все операции с данными: создание, чтение, обновление, удаление задач
 */

// Импортируем необходимые модули
const sqlite3 = require('sqlite3').verbose(); // Модуль для работы с SQLite
const path = require('path'); // Модуль для работы с путями файлов

class Database {
    constructor() {
        // Путь к файлу базы данных (создается автоматически в папке server)
        this.dbPath = path.join(__dirname, 'tasks.db');
        this.db = null; // Здесь будет храниться соединение с БД
    }

    /**
     * ПОДКЛЮЧЕНИЕ К БАЗЕ ДАННЫХ
     * Создает файл БД если его нет и устанавливает соединение
     */
    connect() {
        return new Promise((resolve, reject) => {
            console.log('🔗 Подключаемся к базе данных SQLite...');
            
            // Создаем новое соединение с базой данных
            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    console.error('❌ Ошибка подключения к БД:', err.message);
                    reject(err); // Если ошибка - отклоняем Promise
                } else {
                    console.log('✅ Подключение к SQLite базе данных установлено');
                    // После подключения инициализируем таблицы
                    this.initTables().then(resolve).catch(reject);
                }
            });
        });
    }

    /**
     * ИНИЦИАЛИЗАЦИЯ ТАБЛИЦ
     * Создает таблицу tasks если она не существует
     */
    async initTables() {
        return new Promise((resolve, reject) => {
            console.log('📊 Создаем таблицу tasks...');
            
            // SQL запрос для создания таблицы
            const createTableSQL = `
                CREATE TABLE IF NOT EXISTS tasks (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,        -- Уникальный идентификатор
                    title TEXT NOT NULL,                         -- Название задачи (обязательное)
                    description TEXT,                            -- Описание задачи (необязательное)
                    completed BOOLEAN DEFAULT 0,                 -- Статус выполнения (0/1)
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP, -- Дата создания
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP  -- Дата обновления
                )
            `;

            // Выполняем SQL запрос
            this.db.run(createTableSQL, (err) => {
                if (err) {
                    console.error('❌ Ошибка создания таблицы:', err.message);
                    reject(err);
                } else {
                    console.log('✅ Таблица tasks готова к работе');
                    resolve(); // Успешное завершение
                }
            });
        });
    }

    /**
     * ПОЛУЧИТЬ ВСЕ ЗАДАЧИ
     * Возвращает все задачи из базы данных отсортированные по дате создания (новые сначала)
     */
    getAllTasks() {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM tasks ORDER BY created_at DESC`;
            
            console.log('📥 Загружаем все задачи из БД...');
            
            // db.all() возвращает все строки результата
            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    console.error('❌ Ошибка получения задач:', err);
                    reject(err);
                } else {
                    // Конвертируем boolean значения (SQLite хранит 0/1 как INTEGER)
                    const tasks = rows.map(row => ({
                        ...row,
                        completed: Boolean(row.completed) // Преобразуем 0/1 в true/false
                    }));
                    console.log(`✅ Получено ${tasks.length} задач из БД`);
                    resolve(tasks);
                }
            });
        });
    }

    /**
     * ПОЛУЧИТЬ ЗАДАЧУ ПО ID
     * Возвращает конкретную задачу по её идентификатору
     */
    getTaskById(id) {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM tasks WHERE id = ?`;
            
            console.log(`📥 Загружаем задачу ID: ${id} из БД...`);
            
            // db.get() возвращает только одну строку
            this.db.get(sql, [id], (err, row) => {
                if (err) {
                    console.error('❌ Ошибка получения задачи:', err);
                    reject(err);
                } else if (row) {
                    // Конвертируем boolean значение
                    row.completed = Boolean(row.completed);
                    console.log(`✅ Задача ${id} получена из БД`);
                    resolve(row);
                } else {
                    console.log(`⚠️ Задача ${id} не найдена в БД`);
                    resolve(null); // Задача не найдена
                }
            });
        });
    }

    /**
     * СОЗДАТЬ НОВУЮ ЗАДАЧУ
     * Добавляет задачу в базу данных и возвращает созданную запись
     */
    createTask(taskData) {
        return new Promise((resolve, reject) => {
            const { title, description } = taskData;
            const sql = `INSERT INTO tasks (title, description) VALUES (?, ?)`;
            
            console.log('➕ Создаем новую задачу:', title);
            
            // db.run() выполняет запрос без возврата данных
            this.db.run(sql, [title, description || ''], function(err) {
                if (err) {
                    console.error('❌ Ошибка создания задачи:', err);
                    reject(err);
                } else {
                    console.log(`✅ Задача создана с ID: ${this.lastID}`);
                    // Возвращаем созданную задачу (используем this.lastID для получения ID)
                    this.getTaskById(this.lastID)
                        .then(resolve)
                        .catch(reject);
                }
            }.bind(this)); // bind(this) сохраняет контекст класса
        });
    }

    /**
     * ОБНОВИТЬ ЗАДАЧУ
     * Обновляет данные задачи по ID
     */
    updateTask(id, updates) {
        return new Promise((resolve, reject) => {
            console.log(`✏️ Обновляем задачу ID: ${id}`, updates);
            
            // Разрешенные поля для обновления (защита от SQL инъекций)
            const allowedFields = ['title', 'description', 'completed'];
            const updateFields = [];
            const values = [];

            // Формируем SQL запрос динамически на основе переданных полей
            Object.keys(updates).forEach(key => {
                if (allowedFields.includes(key)) {
                    updateFields.push(`${key} = ?`); // title = ?, description = ?
                    values.push(updates[key]);       // Добавляем значение
                }
            });

            // Проверяем что есть что обновлять
            if (updateFields.length === 0) {
                reject(new Error('Нет полей для обновления'));
                return;
            }

            // Добавляем время обновления
            updateFields.push('updated_at = CURRENT_TIMESTAMP');
            values.push(id); // WHERE id = ?

            const sql = `UPDATE tasks SET ${updateFields.join(', ')} WHERE id = ?`;
            
            this.db.run(sql, values, function(err) {
                if (err) {
                    console.error('❌ Ошибка обновления задачи:', err);
                    reject(err);
                } else {
                    console.log(`✅ Задача ${id} обновлена`);
                    // Возвращаем обновленную задачу
                    this.getTaskById(id)
                        .then(resolve)
                        .catch(reject);
                }
            }.bind(this));
        });
    }

    /**
     * УДАЛИТЬ ЗАДАЧУ
     * Удаляет задачу по ID
     */
    deleteTask(id) {
        return new Promise((resolve, reject) => {
            console.log(`🗑️ Удаляем задачу ID: ${id}`);
            
            const sql = `DELETE FROM tasks WHERE id = ?`;
            
            this.db.run(sql, [id], function(err) {
                if (err) {
                    console.error('❌ Ошибка удаления задачи:', err);
                    reject(err);
                } else {
                    console.log(`✅ Задача ${id} удалена`);
                    resolve({ deleted: this.changes }); // this.changes - количество удаленных строк
                }
            });
        });
    }

    /**
     * УДАЛИТЬ ВЫПОЛНЕННЫЕ ЗАДАЧИ
     * Массовое удаление всех выполненных задач
     */
    deleteCompletedTasks() {
        return new Promise((resolve, reject) => {
            console.log('🗑️ Удаляем выполненные задачи...');
            
            const sql = `DELETE FROM tasks WHERE completed = 1`;
            
            this.db.run(sql, [], function(err) {
                if (err) {
                    console.error('❌ Ошибка удаления выполненных задач:', err);
                    reject(err);
                } else {
                    console.log(`✅ Удалено выполненных задач: ${this.changes}`);
                    resolve({ deleted: this.changes });
                }
            });
        });
    }

    /**
     * ПОЛУЧИТЬ СТАТИСТИКУ
     * Возвращает общую статистику по задачам
     */
    getStats() {
        return new Promise((resolve, reject) => {
            console.log('📊 Запрашиваем статистику...');
            
            const sql = `
                SELECT 
                    COUNT(*) as total,           -- Общее количество задач
                    SUM(completed) as completed, -- Количество выполненных
                    COUNT(*) - SUM(completed) as active -- Количество активных
                FROM tasks
            `;
            
            this.db.get(sql, [], (err, row) => {
                if (err) {
                    console.error('❌ Ошибка получения статистики:', err);
                    reject(err);
                } else {
                    const stats = {
                        total: row.total || 0,
                        completed: row.completed || 0,
                        active: row.active || 0
                    };
                    console.log('✅ Статистика получена:', stats);
                    resolve(stats);
                }
            });
        });
    }

    /**
     * ЗАКРЫТИЕ СОЕДИНЕНИЯ С БД
     * Корректно закрывает соединение с базой данных
     */
    close() {
        if (this.db) {
            console.log('🔒 Закрываем соединение с БД...');
            this.db.close((err) => {
                if (err) {
                    console.error('❌ Ошибка закрытия БД:', err.message);
                } else {
                    console.log('✅ Соединение с БД закрыто');
                }
            });
        }
    }
}

// Экспортируем класс для использования в других файлах
module.exports = Database;