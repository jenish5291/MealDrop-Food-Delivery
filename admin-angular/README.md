# Tomato Food Delivery - Angular Admin Panel

This is the Angular version of the Tomato Food Delivery admin panel, converted from React.

## Features

- Add new food items
- List and manage food items
- View and manage orders
- Update order status

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)

### Installation

```bash
cd admin-angular
npm install
```

### Development Server

```bash
npm start
```

Navigate to `http://localhost:4200/`

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── navbar/
│   │   └── sidebar/
│   ├── pages/
│   │   ├── add/
│   │   ├── list/
│   │   └── orders/
│   ├── app.component.ts
│   └── app.routes.ts
├── assets/
├── styles.css
├── index.html
└── main.ts
```

## API Configuration

The admin panel connects to the backend at `http://localhost:4000`. Make sure the backend server is running before starting the Angular app.

## Tech Stack

- Angular 17
- Angular Router
- RxJS
- Axios
- TypeScript

