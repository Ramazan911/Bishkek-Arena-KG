# Bishkek-Arena-KG
продажа билетов на Бишкек Арене

## Запуск афиши и админки на Windows

Установите Python 3.12 или новее. В PowerShell откройте папку проекта.
Для уже существующего проекта сохраните свои правки и сделайте копию db.sqlite3 и media перед обновлением.

```powershell
git fetch origin
git switch codex/arena-catalog
git pull --ff-only origin codex/arena-catalog
```

Для новой копии вместо этих команд выполните:

```powershell
git clone -b codex/arena-catalog https://github.com/Ramazan911/Bishkek-Arena-KG.git
cd Bishkek-Arena-KG
```

Если нет виртуального окружения, создайте его командой `python -m venv .venv`.
Затем установите зависимости и примените миграции.

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py migrate
```

Только для пустой афиши загрузите 19 примеров один раз. Повторная загрузка может перезаписать записи с теми же номерами.

```powershell
.\.venv\Scripts\python.exe manage.py loaddata demo
```

Создайте своего администратора, если его ещё нет, и запустите сайт.

```powershell
.\.venv\Scripts\python.exe manage.py createsuperuser
.\.venv\Scripts\python.exe manage.py runserver
```

[Главная](http://127.0.0.1:8000/) · [Админка](http://127.0.0.1:8000/admin/)

В разделе «Мероприятия» добавьте событие, отметьте «Опубликовано» и сохраните.
Обновите главную страницу. База, аккаунты и загруженные фото хранятся локально.
Сервер предназначен для разработки. Корзина и билеты работают в деморежиме.
