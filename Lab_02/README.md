# Blog API — лабораторна робота №2

Backend блог-платформи з лабораторної роботи №1, розширений аутентифікацією, авторизацією, файловим сервісом, пошуком, фільтрацією, пагінацією та документацією API.

Стек: **Node.js 24**, **Express 5**, **PostgreSQL**, **Prisma 7**, JWT, Argon2id, Multer 2, Swagger, `node:test` + Supertest.

## Що додано в лабораторній роботі №2

| Функціонал | Де реалізовано |
|------------|----------------|
| Реєстрація з валідацією, вхід, вихід | `src/controllers/auth.controller.js`, `src/routes/auth.routes.js` |
| Хешування паролів Argon2id | `src/utils/password.js` |
| JWT access токени (15 хв) | `src/utils/jwt.js` |
| Refresh токени з ротацією та відкликанням (у БД лише SHA-256 хеш) | `src/services/token.service.js`, модель `RefreshToken` |
| Зміна пароля (відкликає всі сесії) | `PUT /api/auth/password` |
| Middleware аутентифікації (`authenticate`, `optionalAuth`) | `src/middleware/auth.js` |
| Ролі `USER`, `MODERATOR`, `ADMIN` і middleware `authorize` | `src/middleware/authorize.js` |
| Перевірка власника ресурсу (статті, коментарі, файли, профіль) | `ensureOwnerOrRole` у `authorize.js` |
| Пагінація з `totalPages`, `hasMore` | `src/utils/pagination.js` |
| Пошук, фільтрація, сортування за білим списком полів | контролери статей, коментарів, користувачів, файлів |
| Файловий сервіс: завантаження, перегляд, заміна, видалення | `src/controllers/file.controller.js` |
| Валідація файлів (MIME + розширення, до 5 МБ, 1 файл) | `src/middleware/upload.js` |
| Swagger-документація всіх маршрутів | `src/config/swagger.js`, коментарі `@swagger` у `src/routes/*.js` |
| helmet, CORS, rate limiting | `src/app.js` |
| Тести (23 тести) | `tests/*.test.js` |

## Права доступу

| Дія | Гість | USER | MODERATOR | ADMIN |
|-----|:-----:|:----:|:---------:|:-----:|
| Перегляд опублікованих статей, категорій, тегів, коментарів | ✅ | ✅ | ✅ | ✅ |
| Перегляд чернеток | — | лише свої | усі | усі |
| Створення статті, коментаря, завантаження файлу | — | ✅ | ✅ | ✅ |
| Редагування статті | — | свою | будь-яку | будь-яку |
| Видалення статті | — | свою | свою | будь-яку |
| Редагування коментаря | — | свій | свій | свій |
| Видалення коментаря | — | свій | будь-який | будь-який |
| Створення / редагування категорій і тегів | — | — | ✅ | ✅ |
| Видалення категорій і тегів | — | — | — | ✅ |
| Список користувачів, створення, видалення, зміна ролі | — | — | — | ✅ |
| Зміна / видалення файлу | — | свій | свій | будь-який |

## Структура проєкту

```
├── prisma/
│   ├── schema.prisma          # схема БД (User, Category, Post, Tag, Comment, File, RefreshToken)
│   └── seed.js                # початкові дані (admin / moder / user)
├── prisma.config.ts           # конфігурація Prisma 7 (адреса БД, міграції)
├── src/
│   ├── app.js                 # збирання застосунку (без запуску сервера)
│   ├── server.js              # запуск сервера
│   ├── db.js                  # єдиний екземпляр Prisma Client з адаптером pg
│   ├── config/swagger.js      # OpenAPI-специфікація
│   ├── routes/                # маршрути + документація @swagger
│   ├── controllers/           # обробка запитів
│   ├── models/                # робота з БД через Prisma
│   ├── services/              # видача й відкликання токенів
│   ├── middleware/            # auth, authorize, upload, validate, errorHandler
│   ├── utils/                 # jwt, password, pagination, errors
│   └── generated/prisma/      # згенерований клієнт (не в репозиторії)
├── tests/                     # тести node:test + supertest
├── reports/                   # звіт і скріншоти
└── requests.http              # приклади запитів
```

## Запуск

1. Потрібні Node.js 24 LTS (`node -v`) і PostgreSQL. Створіть базу даних:
   ```sql
   CREATE DATABASE blog_db;
   ```
2. Встановіть залежності:
   ```bash
   npm install
   ```
3. Створіть `.env` з прикладу і згенеруйте два секрети для JWT:
   ```bash
   cp .env.example .env
   node -p "require('node:crypto').randomBytes(32).toString('hex')"
   ```
4. Виконайте міграцію, згенеруйте клієнт і додайте початкові дані:
   ```bash
   npx prisma migrate dev --name auth-and-files
   npx prisma generate
   npm run db:seed
   ```
5. Запустіть сервер:
   ```bash
   npm run dev
   ```

Документація: <http://localhost:3000/api-docs> (JSON-специфікація — `/api-docs.json`).

Облікові записи з `seed.js`:

| Роль | Email | Пароль |
|------|-------|--------|
| ADMIN | `admin@blog.local` | `admin12345` |
| MODERATOR | `moder@blog.local` | `moder12345` |
| USER | `user@blog.local` | `user12345` |

## Тести

Тести працюють з окремою базою даних, щоб не чіпати робочі дані:

```bash
# один раз: створити тестову БД і накотити на неї міграції
psql -U postgres -c "CREATE DATABASE blog_test;"
cp .env.test.example .env.test

# накотити міграції на тестову БД
# bash:
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/blog_test?schema=public" npx prisma migrate deploy
# PowerShell:
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/blog_test?schema=public"; npx prisma migrate deploy; Remove-Item Env:DATABASE_URL

npm test
```

`.env.test` перекриває значення з `.env` (`DATABASE_URL`, `UPLOAD_DIR`, `RATE_LIMIT`, `NODE_ENV=test`).

## Змінні середовища

| Змінна | Опис | Приклад |
|--------|------|---------|
| `PORT` | Порт сервера | `3000` |
| `DATABASE_URL` | Рядок підключення до PostgreSQL | `postgresql://postgres:postgres@localhost:5432/blog_db?schema=public` |
| `JWT_SECRET` | Секрет підпису access токенів | 64 hex-символи |
| `JWT_EXPIRES_IN` | Час життя access токена | `15m` |
| `REFRESH_TOKEN_SECRET` | Секрет підпису refresh токенів | 64 hex-символи |
| `REFRESH_TOKEN_EXPIRES_IN` | Час життя refresh токена | `7d` |
| `UPLOAD_DIR` | Папка для файлів | `uploads` |
| `MAX_FILE_SIZE` | Максимальний розмір файлу, байт | `5242880` |
| `FRONTEND_URL` | Дозволене джерело для CORS | `http://localhost:5173` |
| `RATE_LIMIT` | Запитів з однієї IP за 15 хв | `100` |

## Основні маршрути

| Метод | URL | Доступ | Опис |
|-------|-----|--------|------|
| POST | `/api/auth/register` | усі | Реєстрація |
| POST | `/api/auth/login` | усі | Вхід, повертає `accessToken` і `refreshToken` |
| POST | `/api/auth/refresh` | усі | Нова пара токенів (ротація) |
| POST | `/api/auth/logout` | усі | Відкликання refresh токена |
| GET | `/api/auth/me` | авторизовані | Поточний користувач |
| PUT | `/api/auth/password` | авторизовані | Зміна пароля |
| GET | `/api/posts` | усі | `search`, `published`, `categoryId`, `authorId`, `tag`, `dateFrom`, `dateTo`, `sortBy`, `order`, `page`, `limit` |
| GET | `/api/comments` | усі | `postId`, `authorId`, `search`, `sortBy`, `order`, `page`, `limit` |
| GET | `/api/users` | ADMIN | `search`, `role`, `sortBy`, `order`, `page`, `limit` |
| GET | `/api/categories`, `/api/tags` | усі | `search` |
| POST | `/api/files/upload` | авторизовані | `multipart/form-data`: `file`, `postId` |
| GET | `/api/files` | авторизовані | `type` (`image`/`pdf`), `postId`, `search`, `sortBy`, `page`, `limit` |
| GET | `/api/files/:id` | усі | Вміст файлу |
| GET | `/api/files/:id/info` | усі | Метадані |
| PUT | `/api/files/:id` | власник / ADMIN | Заміна файлу |
| DELETE | `/api/files/:id` | власник / ADMIN | Видалення |

Повний опис з прикладами — у Swagger.

Формат відповіді зі списком:

```json
{ "data": [ ... ], "meta": { "page": 1, "limit": 10, "total": 42, "totalPages": 5, "hasMore": true } }
```

Формат помилки:

```json
{ "error": "Помилка валідації", "details": ["Поле \"email\" є обов'язковим"] }
```
