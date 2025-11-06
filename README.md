# 🚀 TaskFlow - FullStack Менеджер Задач

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)
![Express](https://img.shields.io/badge/Express-4.x-blue.svg)
![SQLite](https://img.shields.io/badge/SQLite-3-lightgrey.svg)
![License](https://img.shields.io/badge/license-MIT-yellow.svg)

**Современное веб-приложение для управления задачами** с полноценной клиент-серверной архитектурой

[Особенности](#-особенности) • [Установка](#-установка) • [Использование](#-использование) • [Разработка](#-разработка)

</div>

## 📋 Оглавление

- [🚀 Возможности](#-возможности)
- [🛠 Технологии](#-технологии)
- [📦 Установка](#-установка)
- [🎯 Использование](#-использование)
- [🏗 Архитектура](#-архитектура)
- [🔧 Разработка](#-разработка)
- [🤝 Участие](#-участие)

## 🚀 Возможности

<div align="center">

| Функциональность           | Описание                               |
| -------------------------- | -------------------------------------- |
| ✅ **Управление задачами** | Создание, редактирование, удаление     |
| 🔄 **Статусы выполнения**  | Отметка выполненных задач              |
| 🎯 **Умная фильтрация**    | Все/Активные/Выполненные               |
| 📊 **Статистика**          | Реальная статистика в реальном времени |
| 🎨 **Современный UI**      | Адаптивный дизайн с анимациями         |
| 💾 **Локальная БД**        | SQLite для хранения данных             |

</div>

## 🛠 Технологии

### **Backend**

🟢 **Node.js 18+** - среда выполнения JavaScript
⚫ **Express.js 4.x** - веб-фреймворк
🔷 **SQLite 3** - база данных
🔄 **CORS** - кросс-доменные запросы

### **Frontend**

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

### **Инструменты**

![VS Code](https://img.shields.io/badge/VS_Code-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![NPM](https://img.shields.io/badge/npm-CB3837?style=for-the-badge&logo=npm&logoColor=white)

## 📦 Установка

### **Предварительные требования**

- Node.js 18 или выше
- npm или yarn
- Git

### **Шаги установки**

```bash
# 1. Клонируйте репозиторий
git clone https://github.com/yourusername/taskflow.git
cd taskflow

# 2. Установите зависимости
npm install

# 3. Запустите сервер разработки
npm run dev

# 4. Откройте в браузере
# http://localhost:3000
```

### **Скрипты npm**

```json
{
  "dev": "nodemon server/server.js",
  "start": "node server/server.js",
  "test": "echo \"No tests yet\""
}
```

## 🏗 Архитектура

```
taskflow/
├── 📁 server/                 # Серверная часть
│   ├── 🟨 server.js          # Основной сервер
│   ├── 🟨 database.js        # Модуль БД
│   └── 📄 tasks.db           # База данных (создается авто)
├── 📁 client/                # Клиентская часть
│   ├── 📄 index.html         # Главная страница
│   ├── 🎨 style.css          # Стили
│   └── 🟨 script.js          # Клиентская логика
├── 📄 package.json           # Конфигурация
├── 📄 README.md             # Документация
└── 🗂️ .gitignore            # Игнорируемые файлы
```

## 🎯 Использование

### **Добавление задачи**

1. Введите название в поле "Новая задача"
2. Добавьте описание (опционально)
3. Нажмите "✅ Добавить задачу"

### **Управление задачами**

- **✅ Чекбокс** - переключить статус выполнения
- **✏️ Редактировать** - изменить задачу
- **🗑️ Удалить** - удалить задачу

### **Фильтрация**

- **Все** - показать все задачи
- **Активные** - только невыполненные
- **Выполненные** - только завершенные

## 🔧 Разработка

### **Структура API**

| Метод    | Endpoint         | Описание            |
| -------- | ---------------- | ------------------- |
| `GET`    | `/api/tasks`     | Получить все задачи |
| `POST`   | `/api/tasks`     | Создать задачу      |
| `PUT`    | `/api/tasks/:id` | Обновить задачу     |
| `DELETE` | `/api/tasks/:id` | Удалить задачу      |
| `GET`    | `/api/stats`     | Получить статистику |

### **Пример запроса**

```javascript
// Создание задачи
fetch("/api/tasks", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    title: "Новая задача",
    description: "Описание задачи",
  }),
});
```

## 📊 База данных

```sql
-- Структура таблицы tasks
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🤝 Участие в разработке

Мы приветствуем вклад в развитие проекта!

1. **Форкните репозиторий**
2. **Создайте ветку функции** (`git checkout -b feature/amazing-feature`)
3. **Закоммитьте изменения** (`git commit -m 'Add amazing feature'`)
4. **Запушьте ветку** (`git push origin feature/amazing-feature`)
5. **Откройте Pull Request**

### **Стиль кода**

- Используйте Prettier для форматирования
- Следуйте ESLint правилам
- Пишите комментарии к сложному коду

## 🐛 Отчеты об ошибках

Найдите баг? [Создайте issue](https://github.com/yourusername/taskflow/issues) с детальным описанием.

## 📄 Лицензия

Этот проект распространяется под лицензией MIT. Подробнее в файле [LICENSE](LICENSE).

## 👨‍💻 Авторы

- **Ваше Имя** - [GitHub](https://github.com/yourusername) - [Email](mailto:your.email@example.com)

## 🙏 Благодарности

- Команда **Node.js** за прекрасную платформу
- Сообщество **Express.js** за мощный фреймворк
- **SQLite** за надежную базу данных
- Все **контрибьюторы** проекта

---

<div align="center">

### ⭐ Если проект был полезен, поставьте звезду на GitHub!

**Happy Coding!** 🎉

</div>

---

_Последнее обновление: Ноябрь 2025_
