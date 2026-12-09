# audio-platform

Бекенд-застосунок платформи для прослуховування музики, спроєктований за принципами гексагональної (шарової) архітектури та патерну CQS. Репозиторій містить архітектурний каркас проєкту, власні інженерні стандарти (`standards/`) та автоматизований конвеєр перевірки якості коду.

## 1. Ідея та предметна область

`audio-platform` надає API для керування музичним каталогом та користувацькими колекціями. Основні доменні сутності:

- **User** — обліковий запис користувача платформи.
- **Artist** — профіль виконавця, пов'язаний із користувачем.
- **Album** — музичний реліз виконавця.
- **Track** — аудіокомпозиція з тривалістю та статистикою прослуховувань.
- **Playlist** — користувацька добірка треків із налаштуванням публічності.

## 2. Технологічний стек

- **Платформа та мова:** Node.js, TypeScript (strict mode), `npm`
- **API та транспорт:** Fastify (`fastify-plugin`) + Mercurius (`graphql`, `@graphql-tools/schema`, `@graphql-tools/merge`)
- **Валідація контрактів:** TypeBox (`@fastify/type-provider-typebox`)
- **Робота з даними:** PostgreSQL, MikroORM (`core`, `postgresql`, `decorators`, `migrations`)
- **Безпека та конфігурація:** `bcrypt`, `jsonwebtoken`, `dotenv`

## 3. Архітектура та структура репозиторію

Залежності між шарами спрямовані виключно всередину до доменного ядра (`Presentation -> Application -> Domain <- Infrastructure`), а збірка модулів виконується у `Core`:

```text
├── src/
│   ├── domain/           # Чисті сутності, бізнес-правила, доменні помилки та інтерфейси портів
│   ├── application/      # Use-cases за патерном CQS (CommandBus, QueryBus, окремі класи команд/запитів)
│   ├── infrastructure/   # Реалізації портів (адаптери БД, криптографії, конфігурація середовища)
│   ├── presentation/     # Конфігурація Fastify, об'єднання GraphQL-схем та резолвери Mercurius
│   └── core/             # Composition root: плагіни Fastify та модулі (User, Artist, Album, Track, Playlist)
├── standarts/            # Власні інженерні регламенти (формат spec, шаблон ADR, DoD, чеклист перевірок)
├── tests/                # Smoke-тести та перевірка архітектурних меж
└── DEFENSE.md            # Точка входу для рев'ю та захисту роботи
```

## 4. Команди для запуску

Налаштуйте змінні середовища в кореневій папці у створеному файлі .env:

```
NODE_ENV=development
PORT=3000
POSTGRES_URL=postgresql://postgres:password@localhost:5439/audio-platform
POSTGRES_TEST_URL=postgresql://postgres:password@localhost:5440/audio-platform-test

POSTGRES_USER=postgres
POSTGRES_PORT=5439
POSTGRES_TEST_PORT=5440
POSTGRES_PASSWORD=password
POSTGRES_DB=audio-platform
POSTGRES_TEST_DB=audio-platform-test

JWT_SECRET=example
JWT_EXPIRES_IN=1h
```

```bash
# Встановлення залежностей
npm install

# Статичний аналіз та перевірка архітектурних меж (ESLint)
npm run lint

# Перевірка форматування(Prettier)
npm run format:check

#Розгортання контейнеру для запуску та тестування
docker compose up postgres -d

# Перевірка компіляції TypeScript
npm run build

# Запуск застосунку
npm run dev
```

## 5. Тестування

```bash
#Запуск усіх тестів з розгортанням контейнеру з БД
npm run test

#Прогін мутантів
npm run mutation
```

**Окремий запуск тестів (необхідно самостійно підняти контейнер з тестовою БД)**

```bash
#Розгортання тестової БД
docker compose up postgres-test -d

#Smoke-тести
npm run test:smoke

#Юніт-тести
npm run test:unit

#Інтегровані тести
npm run test:integration

#Наскрізні тести
npm run test:e2e
```

### Конвеєр якості (Git Hooks)

- **`pre-commit`** — запускає перевірку форматування та лінтера на staged-файлах; блокує коміт за наявності помилок.
- **`pre-push`** — виконує перевірку типів (`tsc --noEmit`) та прогін smoke-тестів перед відправкою змін у віддалений репозиторій.

## 6. Навігація по артефактах рев'ю

- **[labN/DEFENSE.md](./docs/)** — короткий звіт для захисту (топ-3 розбіжності, ключові рішення, перевірка).
- **[labN/spec.md](./docs)** — специфікація, ER-модель, сценарії оновлення даних та критерії прийняття.
- **[adr/](./docs/adr/)** — зафіксовані архітектурні рішення (MADR).
- **[mutation.md](./docs/lab3/mutation/mutation.md)** — звіт щодо прогону мутантів та класифікація вижилих
