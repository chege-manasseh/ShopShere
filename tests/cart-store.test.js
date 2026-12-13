const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

function createCart() {
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
  const context = vm.createContext({
    localStorage: storage,
    sessionStorage: storage,
    window: { dispatchEvent() {} },
    Event: class {},
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../js/cart-store.js"), "utf8"), context);
  return { cart: vm.runInContext("Cart", context), storage };
}

const product = {
  id: 1,
  title: "Test product",
  category: "Test",
  thumbnail: "test.png",
  price: 12.34,
  stock: 5,
  minimumOrderQuantity: 2,
};

test("cart persists quantities and calculates totals in cents", () => {
  const { cart } = createCart();
  cart.add(product, 2);
  cart.add(product, 2);
  assert.equal(cart.read()[0].quantity, 4);
  assert.equal(cart.totalCents(cart.read()), 4936);
  cart.setQuantity(1, 3);
  assert.equal(cart.totalCents(cart.read()), 3702);
  cart.remove(1);
  assert.equal(cart.read().length, 0);
});

test("cart enforces minimum and combined stock without changing saved items", () => {
  const { cart } = createCart();
  assert.throws(() => cart.add(product, 1), /quantity/);
  cart.add(product, 4);
  assert.throws(() => cart.add(product, 2), /stock/);
  assert.throws(() => cart.setQuantity(1, 6), /quantity/);
  assert.throws(() => cart.setQuantity(1, 1), /quantity/);
  assert.equal(cart.read()[0].quantity, 4);
});

test("cart rejects invalid saved data instead of treating it as empty", () => {
  const { cart, storage } = createCart();
  storage.setItem("shopshere-cart", '{"invalid":true}');
  assert.throws(() => cart.read(), /invalid/);
  assert.throws(() => cart.add(product, 2), /invalid/);
});
