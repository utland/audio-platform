# Специфікація: Бізнес-сценарії та інтеграція БД `audio-platform`

## 1. Намір та стек технологій

Реалізувати основні бізнес-сценарії музичної платформи (`audio-platform`) крізь GraphQL API: спершу у вигляді повноцінного прототипу на статичних даних (`in-memory`), а потім із заміною шару збереження на PostgreSQL.

- **Платформа та мова:** Node.js, TypeScript (`strict: true`), `pnpm`.
- **API та транспорт:** Fastify (`fastify-plugin`) + Mercurius (`graphql`, `@graphql-tools/schema`, `@graphql-tools/merge`) із модульною SDL-схемою та `loaders` для batch-завантаження зв'язків.
- **Валідація та конфігурація:** TypeBox (`@fastify/type-provider-typebox`), `env-schema`.
- **Робота з даними:** PostgreSQL (ізольований Docker-контейнер на порту `5439`) та MikroORM (`@mikro-orm/core`, `@mikro-orm/postgresql`, `@mikro-orm/migrations`) для мапінгу моделей, міграцій, транзакцій і SQL-запитів.
- **Контекст виконання та логування:** `node:async_hooks` (`AsyncLocalStorage`) для передачі `businessProcessId`, `userId` та зв'язаного логера + Pino (включно з логуванням SQL-запитів MikroORM).
- **Безпека, якість і тестування:** `bcrypt`, `jsonwebtoken`, ESLint (`eslint-plugin-boundaries`), Prettier, Vitest.

## 2. Модульна структура та архітектурні обмеження

У межах поточного завдання реалізуються:

- `src/domain/` — реалізація перевіки інваріантів та бізнес-логіки для кожної сутності, реалізація фабрик
- `src/application/` — прикладні обробники (`CommandHandler` / `QueryHandler`) для всіх бізнес-сценаріїв платформи, перевірки прав доступу та бізнес-правил поверх існуючих портів.
- `src/infrastructure/` — два взаємозамінні набори адаптерів:
  - `in-memory/` — повнофункціональні статичні реалізації портів для етапу API-прототипу;
  - `persistence/` — MikroORM-моделі, мапери, PostgreSQL-репозиторії з транзакціями, ідемпотентністю та обробкою збоїв БД.
- `src/presentation/` — модульні GraphQL SDL-схеми й резолвери для всіх сценаріїв, директиви для перевірки авторизація та аутенфікації.
- `src/core/` — плагін пулу БД із перевіркою з'єднання на старті (`SELECT now()`), кореневий хук `AsyncLocalStorage` (генерація `businessProcessId`, збереження `userId`, прив'язка логера), єдиний глобальний обробник помилок ґґта перемикання адаптерів `in-memory` ↔ `PostgreSQL`.
- `docs/adr/` та `DEFENSE.md` — ADR щодо вибору БД/ORM та керування контекстом/залежностями, аудит реалізації.

### Обов'язкові обмеження

1. **Двоетапна реалізація:** усі бізнес-сценарії спершу перевіряються крізь GraphQL API на `in-memory` адаптерах, після чого в `core` підключаються PostgreSQL-репозиторії без зміни `domain`, `application` і `presentation`.
2. **Сувора декомпозиція меж:** резолвери знають лише про HTTP/GraphQL та шини CQS; обробники в `application` — лише про бізнес-операції, права доступу й порти; SQL-запити й транзакції ізольовані виключно в `src/infrastructure/persistence/`.
3. **Керування залежностями без протягування параметрів:** ініціалізовані ресурси (БД, хешер, JWT-сервіс) впроваджуються через плагіни `core`, а `businessProcessId` та `userId` передаються через `AsyncLocalStorage`. Передавати `businessProcessId` або логер аргументами крізь виклики заборонено.
4. **Наскрізне логування з `businessProcessId`:** кожен рядок логу на будь-якому рівні — включно з SQL-запитами MikroORM та їхніми результатами — автоматично містить `businessProcessId` поточного запиту.
5. **Єдиний глобальний обробник помилок:** обгортання тіла резолверів чи обробників у `try/catch` заборонено; усі помилки перехоплюються централізовано в `core` і перетворюються на структуровану відповідь із кодом помилки та `businessProcessId`.
6. **Fail-fast старт та ізольоване середовище:** під час запуску сервер виконує `SELECT now()` до БД і негайно падає при помилці;

## 3. Схема БД, запити та сценарії поведінки

### 3.1. Схема БД (PostgreSQL)

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    username VARCHAR(64) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE artists (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    stage_name VARCHAR(120) NOT NULL,
    bio TEXT NOT NULL DEFAULT '',
    verified BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE albums (
    id UUID PRIMARY KEY,
    artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    release_year INT NOT NULL CHECK (release_year >= 1900),
    cover_url TEXT
);

CREATE TABLE tracks (
    id UUID PRIMARY KEY,
    artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
    album_id UUID REFERENCES albums(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    duration_sec INT NOT NULL CHECK (duration_sec > 0),
    audio_url TEXT NOT NULL,
    plays_count INT NOT NULL DEFAULT 0 CHECK (plays_count >= 0)
);

CREATE TABLE playlists (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    is_public BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE playlist_tracks (
    playlist_id UUID NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
    track_id UUID NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
    position INT NOT NULL CHECK (position >= 0),
    added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (playlist_id, track_id)
);

CREATE INDEX idx_tracks_artist_id ON tracks(artist_id);
CREATE INDEX idx_tracks_album_id ON tracks(album_id);
CREATE INDEX idx_playlists_owner_id ON playlists(owner_id);
```

### 3.2. Запити (GraphQL API та ключовий SQL)

```graphql
type Query {
  health: HealthStatus!
  getUserProfile(id: ID!): User!
  getTrackById(id: ID!): Track!
  listTracks(limit: Int = 20, offset: Int = 0): [Track!]!
  getAlbumWithTracks(id: ID!): Album!
  getPlaylistWithTracks(id: ID!): Playlist!
}

type Mutation {
  registerUser(email: String!, username: String!, password: String!): AuthPayload!
  loginUser(email: String!, password: String!): AuthPayload!
  createArtistProfile(stageName: String!, bio: String): Artist!
  createAlbum(title: String!, releaseYear: Int!, coverUrl: String): Album!
  publishTrack(title: String!, durationSec: Int!, audioUrl: String!, albumId: ID): Track!
  createPlaylist(title: String!, isPublic: Boolean = true): Playlist!
  addTrackToPlaylist(playlistId: ID!, trackId: ID!): Playlist!
  removeTrackFromPlaylist(playlistId: ID!, trackId: ID!): Playlist!
  recordTrackPlay(trackId: ID!): Track!
}
```

### 3.3. Транзакційність, ідемпотентність та захист від N+1

- **Транзакції:** складені операції запису (наприклад, публікація треку з перевіркою належності альбому артисту та оновленням стану) виконуються в межах єдиної транзакції БД (`em.transactional`) із автоматичним rollback при помилці.
- **Ідемпотентність та конкурентність:** повторне додавання треку до плейлиста обробляється через `ON CONFLICT (playlist_id, track_id) DO NOTHING` без дублікатів і помилок; лічильник прослуховувань оновлюється атомарно на рівні SQL.
- **Усунення N+1:** у спискових запитах (`listTracks`, `getPlaylistWithTracks`, `getAlbumWithTracks`) підвантаження пов'язаних `Artist` та `Album` реалізовано через `Mercurius loaders` на тип сутності замість окремого запиту на кожен елемент).

### 3.4. Сценарії помилок та поведінка на збоях

| Сценарій помилки                                                      | Код                       | Очікувана поведінка системи                                                                                                                                                                         |
| --------------------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Порожня назва, `duration <= 0`, невалідний `email`                    | `BadRequestException`     | Відхиляється TypeBox або доменними інваріантами до звернення до БД; повертається опис помилки та `businessProcessId`.                                                                               |
| Відсутній або невалідний JWT-токен на захищеній мутації               | `UnauhtorizedException`   | Хук аутентифікації кидає `UnauthenticatedError`; глобальний обробник формує контрольовану відповідь.                                                                                                |
| Спроба змінити чужий плейлист або опублікувати трек у чужий альбом    | `ForbiddenException`      | Обробник перевіряє власника сутності та кидає `ForbiddenError`; зміни в БД не виконуються.                                                                                                          |
| Неіснуючий `userId`, `trackId`, `albumId` або `playlistId`            | `NotFoundException`       | Репозиторій повертає `null`, обробник кидає `EntityNotFoundError`.                                                                                                                                  |
| Дублікат `email`, `username` або повторний `Artist` для одного `User` | `ConflictEception`        | Репозиторій перехоплює код PostgreSQL `23505` та мапить його у доменний `ConflictError`.                                                                                                            |
| Втрата з'єднання з PostgreSQL або таймаут пулу                        | `InternalServerException` | Для ідемпотентних запитів читання виконується до 2 повторних спроб (retry із затримкою); при повному збої глобальний обробник логує інцидент із `businessProcessId` без витоку SQL-деталей клієнту. |

## 4. Конвеєр якості та відтворюваність

- **`pre-commit` hook:** форматування (Prettier) та статичний аналіз (ESLint, включно з правилами `eslint-plugin-boundaries`) для staged-файлів.
- **`pre-push` hook:** перевірка типів (`pnpm build`) та запуск тестів (`pnpm test`).
- **Ізольоване середовище БД:** окремий `docker-compose.yml` підіймає PostgreSQL на порту `5439`
- **Скрипти відтворення:**
  - `pnpm lint` — перевірка стилю коду та меж між шарами;
  - `pnpm build` — компіляція TypeScript;
  - `pnpm test:smoke` — прогін усіх сценаріїв крізь GraphQL API на `in-memory` адаптерах;

## 5. Критерії прийняття (Acceptance Criteria)

1. Крізь GraphQL API реалізовані та перевірені спершу на `in-memory` прототипі, а потім на PostgreSQL усі основні сценарії:
   - реєстрація (`registerUser`) та вхід (`loginUser`) із випуском JWT;
   - перегляд профілю користувача (`getUserProfile`);
   - створення профілю виконавця (`createArtistProfile`), створення альбому (`createAlbum`) та публікація треку (`publishTrack`);
   - створення плейлиста (`createPlaylist`), ідемпотентне додавання (`addTrackToPlaylist`) і видалення (`removeTrackFromPlaylist`) треків;
   - фіксація прослуховування треку (`recordTrackPlay`) та вибірки даних (`getTrackById`, `listTracks`, `getAlbumWithTracks`, `getPlaylistWithTracks`).
2. Залежності, `userId` та `businessProcessId` передаються через `AsyncLocalStorage` без протягування параметрів крізь шари; кожен рядок логу (включно з SQL-запитами MikroORM та їхніми результатами) містить `businessProcessId`.
3. На старті пул БД перевіряється запитом `SELECT now()` із негайним завершенням процесу при збої;
4. Діє єдиний глобальний обробник помилок без локальних `try/catch` у резолверах та обробниках; у спискових запитах усунена проблема N+1 (підтверджено кількістю SQL-запитів у логах тестів).
5. Оформлені `DEFENSE.md` (аудит топ-3 зрізаних кутів, де виникла і як виправлена N+1, поведінка на збоях) та ADR у `docs/adr/` щодо вибору PostgreSQL/MikroORM та `AsyncLocalStorage`.
