# Habous Prayer Times

An unofficial Moroccan prayer times application and API powered by data published by the Moroccan Ministry of Habous and Islamic Affairs.

This independent project is not affiliated with or endorsed by the Ministry.

## Technology
- Next.js 16
- React 19
- JavaScript
- Lucide React

## Requirements
- Node.js 20.9 or newer
- npm

## Installation
    npm install

## Development
    npm run dev

Open http://localhost:3000.

## Production
    npm run build
    npm start

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/health` | Service health |
| GET | `/api/v1/available-cities` | Available Moroccan cities |
| GET | `/api/v1/prayer-times?cityId=117` | Prayer times for a city |
| GET | `/api-docs.json` | OpenAPI specification |

## Official Data
Prayer data is collected from https://habous.gov.ma.

The application caches available monthly data and refreshes it periodically. Data availability depends on the months published by the official source. Unpublished prayer times are not invented.

## Disclaimer
This is an unofficial independent project. Verify important prayer times with the official source.

## License
See the LICENSE file.
