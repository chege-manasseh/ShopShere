# ShopShere

# Store
## Store demo

Serve the project over HTTP (for example with Live Server). The products page loads the
DummyJSON catalog and filters it in the browser. The cart is saved in browser local
storage and uses listed prices with free shipping. Checkout is a browser-only demo:
no payment is collected and no order or shipping information is sent to a server.
The confirmation is retained only for the current browser tab.

## Project structure

shopsphere/
│
├── index.html
├── products.html
├── product-details.html
├── cart.html
├── checkout.html
├── order-success.html
│
├── css/
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   ├── pages.css
│   └── responsive.css
│
├── js/
│   ├── config.js
│   ├── api.js
│   ├── main.js
│   │
│   ├── modules/
│   │   ├── products.js
│   │   ├── product-details.js
│   │   ├── cart.js
│   │   ├── checkout.js
│   │   ├── storage.js
│   │   ├── search.js
│   │   └── validation.js
│   │
│   └── utils/
│       ├── formatters.js
│       └── helpers.js
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── README.md
└── .gitignore

# Project flow

![alt text](assets/mermaid-diagram.png)
