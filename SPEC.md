Yes. **You can build a completely JavaScript-based Node.js application and still get surprisingly strong TypeScript-like IntelliSense and type checking without converting the project to TypeScript.**

For your stack, I would actually recommend this approach:

* **Node.js**
* **Express 5**
* **Knex**
* **PostgreSQL**
* **Docker Compose**
* **ESM JavaScript**
* **JSDoc**
* **ESLint**
* **Prettier**
* **`jsconfig.json`**
* **Type checking using TypeScript's compiler, but only against `.js` files**
* Your own `.d.ts` files for libraries/models that don't have adequate types

VS Code's JavaScript language service already understands JSDoc and TypeScript declaration files, so you get IntelliSense without writing TypeScript application code. ([GitHub][1])

---

# 1. The architecture I'd use

Something like:

```text
hotel-api/
├── src/
│   ├── app.js
│   ├── server.js
│   │
│   ├── config/
│   │   └── env.js
│   │
│   ├── db/
│   │   ├── knex.js
│   │   ├── migrations/
│   │   └── seeds/
│   │
│   ├── models/
│   │   ├── user.js
│   │   └── hotel.js
│   │
│   ├── repositories/
│   │   ├── user-repository.js
│   │   └── hotel-repository.js
│   │
│   ├── services/
│   │   └── hotel-service.js
│   │
│   ├── controllers/
│   │   └── hotel-controller.js
│   │
│   ├── routes/
│   │   └── hotel-routes.js
│   │
│   └── middleware/
│       └── error-handler.js
│
├── types/
│   ├── express.d.ts
│   ├── external-library.d.ts
│   └── models.d.ts
│
├── test/
│
├── .vscode/
│   └── settings.json
│
├── docker-compose.yml
├── Dockerfile
├── eslint.config.js
├── .prettierrc
├── jsconfig.json
├── knexfile.js
├── package.json
└── .env
```

The important distinction is:

> `.js` contains your implementation.
> `.d.ts` contains types only.

You can therefore get much of the benefit of TypeScript while keeping your runtime code as ordinary JavaScript.

---

# 2. `package.json`

I'd use ESM rather than CommonJS for a new project.

```json
{
  "name": "hotel-api",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "node --watch src/server.js",
    "start": "node src/server.js",

    "lint": "eslint .",
    "lint:fix": "eslint . --fix",

    "format": "prettier . --write",
    "format:check": "prettier . --check",

    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "dotenv": "^17.0.0",
    "express": "^5.1.0",
    "knex": "^3.1.0",
    "pg": "^8.16.0"
  },
  "devDependencies": {
    "@eslint/js": "^9.0.0",
    "@types/express": "^5.0.0",
    "@types/node": "^24.0.0",
    "eslint": "^9.0.0",
    "globals": "^16.0.0",
    "prettier": "^3.0.0",
    "typescript": "^5.0.0"
  }
}
```

Notice something interesting:

**TypeScript is a dev dependency, but you aren't writing TypeScript.**

We're using `tsc` as a static analyzer for JavaScript.

That's a very useful pattern.

---

# 3. `jsconfig.json`

This is the heart of the VS Code experience.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",

    "checkJs": true,
    "allowJs": true,

    "strict": true,

    "noEmit": true,

    "esModuleInterop": true,
    "skipLibCheck": true,

    "baseUrl": "."
  },

  "include": [
    "src/**/*.js",
    "types/**/*.d.ts",
    "knexfile.js"
  ],

  "exclude": [
    "node_modules",
    "coverage",
    "dist"
  ]
}
```

`checkJs: true` tells the JavaScript language service to actually type-check `.js` files. VS Code specifically supports this workflow through `jsconfig.json`. ([Visual Studio Code][2])

You can think of it as:

```text
TypeScript
   │
   ├── .ts → type checking
   │
   └── .js → type checking through JSDoc
```

---

# 4. You get IntelliSense automatically

For example:

```js
import express from 'express';

const app = express();

app.get('/hotels', (req, res) => {
  res.json({
    hotels: []
  });
});
```

VS Code knows what:

```js
app.get()
```

is.

It knows:

```js
req.params
req.query
req.body

res.json()
res.status()
res.send()
```

etc.

That's because Express has TypeScript declarations available. Express itself documents the use of its external type definitions, and VS Code can consume those declarations even when your application is JavaScript. ([Express.js][3])

---

# 5. JSDoc gives you your own types

Suppose you have a hotel.

Create:

```js
/**
 * @typedef {Object} Hotel
 * @property {number} id
 * @property {string} name
 * @property {string} city
 * @property {number} starRating
 * @property {boolean} active
 */
```

Then:

```js
/**
 * @param {Hotel} hotel
 */
function printHotel(hotel) {
  console.log(hotel.name);
  console.log(hotel.city);
  console.log(hotel.starRating);
}
```

Now VS Code understands:

```js
hotel.name
hotel.city
hotel.starRating
```

and will complain about:

```js
hotel.foo
```

This is one of the core workflows supported by VS Code's JavaScript type checking. ([GitHub][1])

---

# 6. But don't put all your typedefs everywhere

I recommend creating a `types/` directory.

For example:

```text
types/
├── models.d.ts
├── express.d.ts
└── external-library.d.ts
```

Then:

### `types/models.d.ts`

```js
/**
 * @typedef {Object} Hotel
 * @property {number} id
 * @property {string} name
 * @property {string} city
 * @property {number} starRating
 * @property {boolean} active
 */

/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} email
 * @property {string} name
 */

/**
 * @typedef {Object} CreateHotelInput
 * @property {string} name
 * @property {string} city
 * @property {number} starRating
 */
```

Then in a JS file:

```js
/**
 * @typedef {import('../types/models.js').Hotel} Hotel
 */
```

Or, with a declaration file, you can use JSDoc imports to reference types. TypeScript's JSDoc implementation supports `@import`, `@typedef`, `@type`, `@param`, `@returns`, etc. ([TypeScript][4])

---

# 7. Even better: define types in `.d.ts`

For larger projects I'd actually use:

### `types/models.d.ts`

```ts
export interface Hotel {
  id: number;
  name: string;
  city: string;
  starRating: number;
  active: boolean;
}

export interface CreateHotelInput {
  name: string;
  city: string;
  starRating: number;
}

export interface User {
  id: number;
  email: string;
  name: string;
}
```

Yes, **this file contains TypeScript syntax**.

But importantly:

> Your application is still 100% JavaScript.

You're using TypeScript purely as a type-description language.

Then:

```js
/**
 * @typedef {import('../types/models.js').Hotel} Hotel
 * @typedef {import('../types/models.js').CreateHotelInput} CreateHotelInput
 */
```

And:

```js
/**
 * @param {CreateHotelInput} input
 * @returns {Promise<Hotel>}
 */
export async function createHotel(input) {
  // ...
}
```

This is probably the approach I'd recommend for your project.

---

# 8. Knex becomes particularly nice

Knex actually documents using JSDoc specifically for this purpose.

For example:

```js
/**
 * @typedef {Object} Hotel
 * @property {number} id
 * @property {string} name
 * @property {string} city
 */

/**
 * @returns {import('knex').Knex.QueryBuilder<Hotel, Hotel[]>}
 */
function findHotels() {
  return db('hotels')
    .select('*');
}
```

Now:

```js
const hotels = await findHotels();

hotels[0].name
```

gets IntelliSense.

Knex's own documentation explicitly shows using JSDoc generic types in plain JavaScript for query-builder autocomplete. ([Knex.js][5])

Knex also ships TypeScript definitions, so VS Code can understand the library itself. ([Knex.js][6])

---

# 9. Knex database configuration

### `src/db/knex.js`

```js
import knex from 'knex';

import config from '../../knexfile.js';

/**
 * @type {import('knex').Knex}
 */
const db = knex(config.development);

export default db;
```

This is exactly the kind of pattern Knex recommends for getting IntelliSense in JavaScript. ([GitHub][7])

---

# 10. Model/repository

For example:

### `src/repositories/hotel-repository.js`

```js
import db from '../db/knex.js';

/**
 * @typedef {import('../../types/models.js').Hotel} Hotel
 */

/**
 * Find all active hotels.
 *
 * @returns {Promise<Hotel[]>}
 */
export async function findActiveHotels() {
  return db('hotels')
    .select([
      'id',
      'name',
      'city',
      'star_rating as starRating',
      'active'
    ])
    .where('active', true);
}

/**
 * Find hotel by ID.
 *
 * @param {number} id
 * @returns {Promise<Hotel | undefined>}
 */
export async function findHotelById(id) {
  return db('hotels')
    .where('id', id)
    .first();
}
```

Now if you do:

```js
const hotel = await findHotelById(10);
```

VS Code knows:

```text
hotel
 ├── id
 ├── name
 ├── city
 ├── starRating
 └── active
```

And it knows that:

```js
hotel.name
```

is a string.

---

# 11. You can type Express request bodies

This is where JSDoc becomes really useful.

Suppose:

```js
/**
 * @typedef {import('../../types/models.js').CreateHotelInput} CreateHotelInput
 */
```

Then:

```js
/**
 * @param {import('express').Request<
 *   {},
 *   {},
 *   CreateHotelInput
 * >} req
 * @param {import('express').Response} res
 */
export async function createHotel(req, res) {
  const input = req.body;

  input.name;
  input.city;
  input.starRating;

  res.status(201).json(input);
}
```

VS Code will understand the shape of:

```js
req.body
```

without TypeScript application code.

---

# 12. You can type Express route params too

For example:

```js
/**
 * @param {import('express').Request<
 *   { id: string }
 * >} req
 * @param {import('express').Response} res
 */
export async function getHotel(req, res) {
  const id = Number(req.params.id);

  const hotel = await findHotelById(id);

  res.json(hotel);
}
```

Now:

```js
req.params.id
```

is known as a string.

---

# 13. What about a library that has NO types?

This is one of the best parts of your proposed setup.

Suppose you install:

```bash
npm install some-library
```

and it doesn't have types.

You can create:

```text
types/
└── some-library.d.ts
```

For example:

```ts
declare module 'some-library' {
  export interface ClientOptions {
    apiKey: string;
    timeout?: number;
  }

  export class Client {
    constructor(options: ClientOptions);

    send(message: string): Promise<{
      id: string;
      status: string;
    }>;
  }
}
```

Now JavaScript:

```js
import { Client } from 'some-library';

const client = new Client({
  apiKey: process.env.API_KEY
});

const result = await client.send('hello');

result.id;
result.status;
```

VS Code now knows everything.

You've effectively created your own `@types` package locally.

---

# 14. You can even partially type an untyped library

You don't have to describe the entire library.

For example:

```ts
declare module 'some-library' {
  export function sendMessage(
    to: string,
    message: string
  ): Promise<{
    id: string;
    accepted: boolean;
  }>;
}
```

That's enough for your application.

This is particularly useful for obscure Node packages.

---

# 15. What if the library is completely dynamic?

You can intentionally use `any`.

```ts
declare module 'crazy-library' {
  const anything: any;

  export default anything;
}
```

Then your project won't complain.

But I'd recommend doing this only as a temporary escape hatch.

A better progression is:

```text
untyped library
      ↓
any
      ↓
basic declaration
      ↓
accurate declaration
```

---

# 16. You can create domain types independently of database models

This is important.

Don't make your database row automatically equal your API model.

For example:

```ts
export interface HotelRow {
  id: number;
  name: string;
  city: string;
  star_rating: number;
  active: boolean;
}
```

Then:

```ts
export interface Hotel {
  id: number;
  name: string;
  city: string;
  starRating: number;
  active: boolean;
}
```

Then your repository can transform:

```js
/**
 * @returns {Promise<Hotel[]>}
 */
export async function findHotels() {
  const rows = await db('hotels');

  return rows.map(row => ({
    id: row.id,
    name: row.name,
    city: row.city,
    starRating: row.star_rating,
    active: row.active
  }));
}
```

This gives you a clean boundary:

```text
PostgreSQL
    ↓
Knex
    ↓
HotelRow
    ↓
Repository
    ↓
Hotel
    ↓
Service
    ↓
Controller
    ↓
HTTP JSON
```

That's much better for a serious application.

---

# 17. Runtime validation is a different problem

This is important:

**JSDoc does not validate runtime data.**

Suppose:

```js
/**
 * @type {CreateHotelInput}
 */
const input = req.body;
```

TypeScript might believe:

```js
input.starRating
```

is a number.

But a malicious client could send:

```json
{
  "name": "Hotel ABC",
  "city": "Bangkok",
  "starRating": "hello"
}
```

JSDoc doesn't magically validate it.

For API boundaries, I'd eventually add something like:

```text
HTTP request
     ↓
Zod / Valibot / Joi
     ↓
validated data
     ↓
typed application
```

For example with Zod:

```js
const CreateHotelSchema = z.object({
  name: z.string(),
  city: z.string(),
  starRating: z.number().int().min(1).max(5)
});
```

Then:

```js
const input = CreateHotelSchema.parse(req.body);
```

You get:

```text
runtime validation
+
static type information
```

That's a very powerful combination.

---

# 18. ESLint

I'd use the modern flat configuration.

### `eslint.config.js`

```js
import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      'node_modules/**',
      'coverage/**'
    ]
  },

  js.configs.recommended,

  {
    files: ['**/*.js'],

    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node
      }
    },

    rules: {
      'no-unused-vars': 'error',
      'no-undef': 'error',
      'no-console': 'off'
    }
  }
];
```

Then:

```bash
npm run lint
```

---

# 19. Prettier

### `.prettierrc`

```json
{
  "singleQuote": true,
  "semi": true,
  "trailingComma": "all",
  "printWidth": 100
}
```

And:

```bash
npm run format
```

I recommend keeping ESLint responsible for **code correctness/style rules** and Prettier responsible for **formatting**.

---

# 20. Docker Compose

For development:

### `docker-compose.yml`

```yaml
services:
  postgres:
    image: postgres:17
    environment:
      POSTGRES_DB: hotel
      POSTGRES_USER: hotel
      POSTGRES_PASSWORD: hotel
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data

  api:
    build: .
    depends_on:
      - postgres
    environment:
      NODE_ENV: development
      DATABASE_URL: postgres://hotel:hotel@postgres:5432/hotel
    ports:
      - '3000:3000'
    volumes:
      - .:/app
      - /app/node_modules
    command: npm run dev

volumes:
  postgres_data:
```

Then your Node app talks to:

```text
postgres:5432
```

inside Docker rather than:

```text
localhost:5432
```

---

# 21. The type-checking workflow

Your development loop becomes:

```text
                 ┌──────────────┐
                 │ VS Code      │
                 │ IntelliSense  │
                 └──────┬───────┘
                        │
              JSDoc + .d.ts
                        │
                        ▼
                 ┌──────────────┐
                 │ JavaScript   │
                 │ .js files    │
                 └──────┬───────┘
                        │
            ┌───────────┴───────────┐
            ▼                       ▼
       ESLint                   tsc --noEmit
            │                       │
            ▼                       ▼
       Code quality             Type checking
```

You don't need a compilation step.

Your runtime is still:

```bash
node src/server.js
```

Your type checker is:

```bash
npx tsc --noEmit
```

---

# 22. I would make CI run all three

For example:

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
```

So a pull request must satisfy:

```text
ESLint       ✓
Prettier     ✓
Type checking ✓
Tests        ✓
```

---

# 23. One particularly useful trick: `@ts-check`

You can also enable checking per file:

```js
// @ts-check
```

For example:

```js
// @ts-check

/**
 * @param {number} id
 */
function findHotel(id) {
  return id;
}

findHotel('hello');
```

VS Code will flag:

```text
Argument of type 'string' is not assignable to parameter of type 'number'
```

VS Code explicitly supports this as an opt-in JavaScript type-checking mechanism. ([Visual Studio Code][8])

But for your project I'd use:

```json
"checkJs": true
```

globally.

---

# 24. One caveat: JavaScript type checking isn't TypeScript

You should understand the tradeoff.

You get:

**Excellent**

* IntelliSense
* autocomplete
* function signatures
* parameter checking
* return types
* object types
* generics
* library types
* custom `.d.ts`
* model types
* import types
* Express types
* Knex types
* refactoring
* navigation

But TypeScript gives you a better experience for very complicated type-level programming.

For your backend, however, **JSDoc + `.d.ts` + `checkJs` can go surprisingly far**.

And since you're specifically interested in learning JavaScript/Node rather than making TypeScript syntax the center of the project, I think it's a very reasonable architecture.

---

# 25. The setup I'd recommend for you

I'd use this exact philosophy:

```text
                 JavaScript application
                         │
                         │
                ┌────────┴────────┐
                │                 │
              JSDoc             .d.ts
                │                 │
                └────────┬────────┘
                         │
                  TypeScript engine
                         │
              ┌──────────┴──────────┐
              │                     │
          VS Code              tsc --noEmit
        IntelliSense          CI typecheck
```

And organize your types like:

```text
types/
├── models.d.ts
├── database.d.ts
├── express.d.ts
└── external/
    ├── some-library.d.ts
    └── another-library.d.ts
```

while your actual application remains:

```text
src/
├── controllers/*.js
├── services/*.js
├── repositories/*.js
├── routes/*.js
├── middleware/*.js
└── models/*.js
```

This gives you a **JavaScript-first backend with a TypeScript-powered type system**, rather than a TypeScript application.

That's probably the sweet spot for what you're asking for.

And Knex is particularly well suited to this approach because its own documentation explicitly demonstrates JSDoc-based query typing and IntelliSense in plain JavaScript. ([Knex.js][5])

If you want, I can next lay out a **complete runnable Express + Knex + PostgreSQL Docker project** with migrations, repositories, services, controllers, JSDoc model types, custom `.d.ts`, ESLint, Prettier, `tsc --checkJs`, and VS Code configuration.

[1]: https://github.com/microsoft/vscode-docs/blob/main/docs/languages/javascript.md?utm_source=chatgpt.com "vscode-docs/docs/languages/javascript.md at main · microsoft/vscode-docs · GitHub"
[2]: https://code.visualstudio.com/docs/languages/jsconfig?utm_source=chatgpt.com "jsconfig.json"
[3]: https://expressjs.com/en/5x/starter/installing/?utm_source=chatgpt.com "Installing · Express.js 5.x"
[4]: https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html?utm_source=chatgpt.com "TypeScript: Documentation - JSDoc Reference"
[5]: https://knexjs.org/guide/query-builder.html?utm_source=chatgpt.com "Knex Query Builder | Knex.js"
[6]: https://knexjs.org/guide/?utm_source=chatgpt.com "Installation | Knex.js"
[7]: https://github.com/knex/knex?utm_source=chatgpt.com "GitHub - knex/knex: A query builder for PostgreSQL, MySQL, CockroachDB, SQL Server, SQLite3 and Oracle, designed to be flexible, portable, and fun to use. · GitHub"
[8]: https://code.visualstudio.com/docs/nodejs/working-with-javascript?from=20423&from_column=20423&utm_source=chatgpt.com "Working with JavaScript"

