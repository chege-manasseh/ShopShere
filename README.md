# ShopShere

ShopShere is a front-end storefront demo built with HTML, CSS and JavaScript. It
uses the [DummyJSON products API](https://dummyjson.com/docs/products) for sample
products and reviews. It is not a real shop: no payments are collected, orders
are not submitted, and products are not shipped.

## Features

- **Home and information pages:** a landing page with featured collections,
  plus About and Contact pages. The Contact form is a disabled preview and
  does not send messages.
- **Product catalog:** search by title, brand, category or tag; filter by
  category, brand, price, rating, stock and discount; and sort by newest,
  price, rating or name. Filters and sorting run in the browser after the
  catalog loads.
- **Quick view:** product details, ratings, reviews and an image gallery.
  Gallery arrows are disabled when only one image is available.
- **Cart:** add items from quick view, change quantities and remove items.
  Quantities respect the product's minimum order quantity and stock snapshot.
  The shared header displays the total quantity in the cart.
- **Demo checkout:** review the cart, enter shipping information and confirm a
  simulated order. The cart uses the listed product prices, does not apply the
  displayed discounts, and treats shipping as free.

## Getting started

Use a modern browser with JavaScript and browser storage enabled. No package
installation or build step is required. An internet connection is needed to
load the DummyJSON catalog and its product images.

From the project directory, start a local HTTP server. For example, with
Python 3 installed:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000/](http://localhost:8000/). VS Code Live Server is
also suitable. Serve the site over HTTP rather than opening the files directly:
the shared header and product quick-view template are loaded with `fetch`.

To publish the static site with GitHub Pages, configure the repository's Pages
source to deploy the desired branch from the repository root.

## How it works

1. The home page links to the product catalog.
2. `js/products.js` requests `https://dummyjson.com/products?limit=0` and
   renders the catalog. Search, filters and sorting operate on the loaded
   products. If the request fails, the page displays an error.
3. `js/product.js` loads the dialog from `product-details.html` when a visitor
   opens a quick view. Products can be added to the cart from this dialog.
4. `js/cart-store.js` stores product snapshots and quantities under
   `shopshere-cart` in `localStorage`. The cart is local to the browser and
   origin; it does not reserve stock or synchronize with a server.
5. At checkout, form fields are validated by the browser. Confirming the demo
   clears the cart and stores the confirmation total under
   `shopshere-demo-receipt` in `sessionStorage` for the current tab. The
   shipping details are not saved or sent.

The shared navigation is defined in `header.html` and loaded by `js/header.js`.
Pages using it load `js/cart-store.js` first so the cart counter is available.
The header search opens a prompt and sends its query to the catalog page.

## Project structure

```text
index.html             Home page
about.html             About the storefront demo
contact.html           Contact details and disabled form preview
products.html          Catalog, search and filters
product-details.html   Quick-view dialog template
cart.html              Cart and order summary
checkout.html          Demo checkout and confirmation
header.html            Shared navigation template
order.html             Empty placeholder
css/                   Page, header, catalog and quick-view styles
js/                    Header, catalog, quick-view, cart and checkout logic
assets/                Local images and project diagram
tests/                 Cart storage tests
```

## Testing

With Node.js 18 or newer installed, run the focused cart tests:

```sh
node --test tests/cart-store.test.js
```

For a manual check, serve the site over HTTP, browse and filter the catalog,
open a product, add it to the cart, change its quantity and complete the demo
checkout. Try the layout on both desktop and mobile widths. Products with less
stock than their minimum order quantity cannot be added.

## Current limitations

- There is no backend, account system, payment processing, order fulfillment,
  live inventory reservation or connected contact form. Profile and wishlist
  controls are placeholders.
- Product and review data, images, availability and minimum quantities come
  from DummyJSON. If the API or images are unavailable, catalog content may
  not load. Saved cart prices and stock are snapshots, not live updates.
- The home page's featured collections are visual content rather than
  collection links; `order.html` is an empty placeholder.

## License

This project is distributed under the [MIT License](LICENSE).
