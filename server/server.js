/**
 * ОСНОВНОЙ СЕРВЕРНЫЙ ФАЙЛ
 * Запускает веб-сервер, настраивает API endpoints и middleware
 * Обрабатывает HTTP запросы и взаимодействует с базой данных
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const Database = require('./database');

const app = express();
const port = 3000;
const db = new Database();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

// Логирование запросов
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// ==================== API ENDPOINTS ====================

// GET /api/tasks - получить все задачи
app.get('/api/tasks', async (req, res) => {
    try {
        console.log('📥 Запрос на получение всех задач');
        const tasks = await db.getAllTasks();
        res.json({ 
            success: true, 
            data: tasks,
            count: tasks.length 
        });
    } catch (error) {
        console.error('❌ Ошибка:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Не удалось загрузить задачи' 
        });
    }
});

// POST /api/tasks - создать новую задачу
app.post('/api/tasks', async (req, res) => {
    try {
        const { title, description } = req.body;
        console.log('📝 Создание задачи:', title);
        
        if (!title || title.trim() === '') {
            return res.status(400).json({
                success: false,
                error: 'Название задачи обязательно'
            });
        }

        const task = await db.createTask({
            title: title.trim(),
            description: description ? description.trim() : ''
        });

        res.status(201).json({
            success: true,
            data: task,
            message: 'Задача создана'
        });
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
        res.status(500).json({
            success: false,
            error: 'Не удалось создать задачу'
        });
    }
});

// PUT /api/tasks/:id - обновить задачу
app.put('/api/tasks/:id', async (req, res) => {
    try {
        const taskId = parseInt(req.params.id);
        const updates = req.body;
        console.log(`✏️ Обновление задачи ${taskId}`, updates);

        const result = await db.updateTask(taskId, updates);
        res.json({
            success: true,
            data: result,
            message: 'Задача обновлена'
        });
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
        res.status(500).json({
            success: false,
            error: 'Не удалось обновить задачу'
        });
    }
});

// DELETE /api/tasks/:id - удалить задачу
app.delete('/api/tasks/:id', async (req, res) => {
    try {
        const taskId = parseInt(req.params.id);
        console.log(`🗑️ Удаление задачи ${taskId}`);
        
        const result = await db.deleteTask(taskId);
        
        if (result.deleted > 0) {
            res.json({
                success: true,
                message: 'Задача удалена'
            });
        } else {
            res.status(404).json({
                success: false,
                error: 'Задача не найдена'
            });
        }
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
        res.status(500).json({
            success: false,
            error: 'Не удалось удалить задачу'
        });
    }
});

// DELETE /api/tasks - удалить выполненные задачи
app.delete('/api/tasks', async (req, res) => {
    try {
        console.log('🗑️ Удаление выполненных задач');
        
        // Сначала получаем все задачи чтобы посчитать выполненные
        const tasks = await db.getAllTasks();
        const completedTasks = tasks.filter(task => task.completed);
        
        // Удаляем каждую выполненную задачу
        for (const task of completedTasks) {
            await db.deleteTask(task.id);
        }
        
        res.json({
            success: true,
            message: `Удалено выполненных задач: ${completedTasks.length}`
        });
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
        res.status(500).json({
            success: false,
            error: 'Не удалось удалить выполненные задачи'
        });
    }
});

// GET /api/stats - получить статистику
app.get('/api/stats', async (req, res) => {
    try {
        console.log('📊 Запрос статистики');
        const stats = await db.getStats();
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('❌ Ошибка:', error);
        res.status(500).json({
            success: false,
            error: 'Не удалось загрузить статистику'
        });
    }
});

// ==================== FALLBACK ROUTE ====================

// Исправленный fallback route - используем регулярное выражение
app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
});

// ==================== ЗАПУСК СЕРВЕРА ====================

async function startServer() {
    try {
        console.log('🔧 Запуск сервера...');
        await db.connect();
        
        app.listen(port, () => {
            console.log('🎉 ==================================');
            console.log(`🚀 Сервер запущен на порту ${port}`);
            console.log(`🌐 URL: http://localhost:${port}`);
            console.log('🎉 ==================================');
        });
        
    } catch (error) {
        console.error('❌ Ошибка запуска:', error);
        process.exit(1);
    }
}

startServer();