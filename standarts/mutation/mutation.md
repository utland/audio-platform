# Звіт з мутаційного тестування (StrykerJS)

## 1. Конфігурація та область перевірки

- **Інструмент:** StrykerJS (`@stryker-mutator/core` + `@stryker-mutator/vitest-runner`)
- **Test Runner:** Vitest (`vitest.unit.config.ts`, ізольовані unit-тести без підняття БД)
- **Область мутації:** доменні модулі `src/domain/playlist/**/*.ts`, `src/domain/user/**/*.ts`

## 2. Початкові результати (до підсилення тестів)

![Початковий звіт StrykerJS](./screenshots/before.png)

## 3. Класифікація вижилих мутантів

|  №  | Файл та рядок                          | Мутація (що змінив Stryker) | Категорія         | Обґрунтування                                                                                           |
| :-: | :------------------------------------- | :-------------------------- | :---------------- | :------------------------------------------------------------------------------------------------------ |
|  1  | `src/domain/playlist/playlist.factory` | "User not found" -> ""      | Прийнятний        | в тестах ми перевіряємо помилку за її типом (NotFound, BadRequest, Conflict), а message не так важливий |
|  2  | `src/domain/playlist/playlist.entity`  | === -> !==                  | Реальна прогалина | неіснуючий track не ловить помилку                                                                      |
|  3  | `src/domain/playlist/playlist.entity`  | === -> true                 | Реальна прогалина | неіснуючий track не ловить помилку                                                                      |
|  4  | `src/domain/user/user.factory.ts`      | Email already in use        | Прийнятний        | в тестах ми перевіряємо помилку за її типом (NotFound, BadRequest, Conflict), а message не так важливий |
|  5  | `src/domain/user/user.factory.ts`      | Login already in use        | Прийнятний        | в тестах ми перевіряємо помилку за її типом (NotFound, BadRequest, Conflict), а message не так важливий |

## 4. Результати після підсилення тестів

![Кінцквий звіт StrykerJS](./screenshots/after.png)
