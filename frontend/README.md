# ArenaGo — Бишкек Арена

## Запуск в PowerShell из корня репозитория

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py runserver
```

Откройте http://127.0.0.1:8000/ . Для повторного запуска достаточно последней команды.
Django обрабатывает шаблон frontend/index.html и подключает статические файлы.

## Учебный режим

События описаны в arena.js. Вход по нику, корзина и билеты работают через localStorage.
Используйте вымышленные данные. Реальной оплаты и бронирования нет.
Источники фотографий и афиш указаны в images/sources.md и images/ticket/sources.md.
