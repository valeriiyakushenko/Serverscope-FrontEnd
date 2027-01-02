# Serverscope FrontEnd

[![deploy](https://github.com/valeriiyakushenko/Serverscope-FrontEnd/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/valeriiyakushenko/Serverscope-FrontEnd/actions/workflows/deploy.yml)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/RTK%20Query-2-764ABC?logo=redux&logoColor=white)
![Sass](https://img.shields.io/badge/SCSS-modules-CC6699?logo=sass&logoColor=white)
![nginx](https://img.shields.io/badge/nginx-image-009639?logo=nginx&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

The Serverscope website lists the games and their servers. For each server it shows rank, players online, charts of online, rank and uptime, and a forecast for the top servers.

**Live: [serverscope.org](https://serverscope.org)**

It is one of the three parts of **Serverscope**: [Worker](https://github.com/valeriiyakushenko/Serverscope-Worker) (data collector) · [BackEnd](https://github.com/valeriiyakushenko/Serverscope-BackEnd) (REST API) · FrontEnd.

![Serverscope home page](docs/home.png)

## How Serverscope fits together

```mermaid
flowchart LR
    steam["Steam Web API"] -->|every 15 min| worker["Worker<br/>collect · store · rank · forecast"]
    worker -->|writes| db[("PostgreSQL")]
    db -->|reads| api["BackEnd<br/>REST API"]
    api <-->|cache · rate limits| redis[("Redis")]
    api -->|HTTP| web["<b>FrontEnd</b><br/>website"]

    classDef current fill:#257de0,stroke:#1757ac,color:#ffffff
    class web current
```

The website talks only to the BackEnd, through `/api`. All data comes from the Worker, which collects the server lists from Steam every 15 minutes and ranks the servers once a day.

## Pages

**Home** shows the six games with the most players. Each card has a sparkline of the last 24 hours and the number of servers online now.

**Game servers** lists the servers of one game. You can search by name, filter by region, map, IP address, online status, VAC and the settings of the game, and sort by rank, players or name. Filters, sorting and the page number are kept in the URL, so a link opens the same list. Each row has a 24-hour sparkline, the country flag of the server and a button that copies the address.

Above the list is the game's online for 1, 7 or 30 days. The Forecast button continues it with a dashed line: for 1 day on the 1-day chart, for 7 days on the others. The Maps and Regions tabs show average and peak players by map and by region for 24 hours or 7 days.

![Servers of Rust, sorted by rank](docs/game-servers.png)

**Server** shows charts of players online and uptime for 1, 3, 7 or 30 days and of daily rank for 3, 7 or 30 days, next to the current details: players, weekly average, record, ports, status and game settings. For the top 100 servers of each game, the Forecast button continues the online chart for the next 24 hours. If a server has active anomaly flags, the page shows them with the reason.

![Server page with online, rank and uptime charts](docs/server.png)

The page also shows the best time to play: the usual online by weekday and hour.

**Games** is the catalog of all 16 tracked games, with search, sorting and pages.

**Charts** lists fast-growing servers: which ones gained players lately, by game. The list is updated once a day.

**Accounts**: visitors can log in with Steam, Google or Discord, or sign up with an email and a password. On the Account page they connect and disconnect these services, add an email, change the password and delete the account. The session is an `HttpOnly` cookie, so scripts never see it. The Privacy page says what is stored.

**Favorites**: a logged-in visitor adds a server with the star button on its page. Favorites come first in the table of their game, and the Favorites page lists them by game.

## How it is built

- **Data**: RTK Query, one API slice with an endpoint per BackEnd route. Responses are cached by their request arguments.
- **Charts**: Recharts. The server page draws online as an area, rank as a step line and uptime as bars; lists use sparklines.
- **Styles**: SCSS modules with shared color tokens, in a dark theme with a lime accent. The background is a WebGL light-ray effect built with [ogl](https://github.com/oframe/ogl).
- **Production**: a two-stage Docker image. The first stage runs `npm run build`, so a type error means no image. The final stage is nginx: it serves the static files, sends `/api/*` to the BackEnd, returns `index.html` for page paths and caches hashed assets for a year.
- **Text without JavaScript**: nginx takes the home, games, game and server pages and the sitemap from the BackEnd, which puts the title, the description and the main numbers into `index.html`. The app replaces this text when its data is loaded. If the BackEnd does not answer, nginx returns the plain `index.html`.

## Quick start

You need Node.js 24 (the version in the Docker image) and a running [BackEnd](https://github.com/valeriiyakushenko/Serverscope-BackEnd) on `http://localhost:3000`.

```bash
git clone https://github.com/valeriiyakushenko/Serverscope-FrontEnd.git
cd Serverscope-FrontEnd
npm ci
npm run dev        # http://localhost:5173, /api is proxied to localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server; `/api/*` goes to the BackEnd without the prefix |
| `npm run build` | type check (`tsc -b`) and production build to `dist/` |
| `npm run preview` | serve the built `dist/` |
| `npm run lint` | ESLint |

The app itself needs no environment variables: it always calls `/api` on its own origin.

<details>
<summary><b>Docker and deployment</b></summary>

```bash
docker build -t serverscope-frontend .
docker run -d -p 8080:80 -e BACKEND_URL=http://host.docker.internal:3000 serverscope-frontend
```

| Variable | Purpose |
|---|---|
| `BACKEND_URL` | where nginx sends `/api/*` and takes pages with text, without a trailing slash |

Development happens in `dev`. A push to `main` is a deploy: [GitHub Actions](.github/workflows/deploy.yml) builds the image and publishes it to GitHub Container Registry, and Watchtower installs it on the server. The site is published at [serverscope.org](https://serverscope.org) through a Cloudflare Tunnel, so no ports are open on the server. The same address serves the API under `/api`, with Swagger at [/api/v1/docs](https://serverscope.org/api/v1/docs).

</details>

## Project structure

```
src/
  App.tsx           routes and the page frame
  pages/            Home, Games, GameServers, Server, Charts, Auth, Account, Favorites, Privacy
  components/       game cards and tables, sparklines, status badge, backgrounds
  layout/           navbar, footer, background
  services/         RTK Query API slice and endpoints
  store/            Redux store
  styles/           color tokens
```

## License

[MIT](LICENSE)

Flag pictures in `public/flags` come from [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT). Server countries: [IP Geolocation by DB-IP](https://db-ip.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
