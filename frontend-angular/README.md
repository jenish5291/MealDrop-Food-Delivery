# Tomato Food Delivery - Angular Frontend

This is the Angular version of the Tomato Food Delivery customer frontend, converted from React.

## Features

- Home page with food browsing
- Menu categories
- Shopping cart
- User login/register
- Order placement with Stripe payment
- Order tracking
- Responsive design

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)

### Installation

```bash
cd frontend-angular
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
│   │   ├── app-download/
│   │   ├── explore-menu/
│   │   ├── food-display/
│   │   ├── food-item/
│   │   ├── footer/
│   │   ├── header/
│   │   ├── login-popup/
│   │   └── navbar/
│   ├── pages/
│   │   ├── cart/
│   │   ├── home/
│   │   ├── my-orders/
│   │   ├── place-order/
│   │   └── verify/
│   ├── services/
│   │   └── store.service.ts
│   ├── app.component.ts
│   └── app.routes.ts
├── assets/
├── styles.css
├── index.html
└── main.ts
```

## API Configuration

The frontend connects to the backend at `http://localhost:4000`. Make sure the backend server is running before starting the Angular app.

## Tech Stack

- Angular 17
- Angular Router
- RxJS
- Axios
- TypeScript

