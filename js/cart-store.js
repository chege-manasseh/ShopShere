const Cart = (() => {
  const key = "shopshere-cart";

  function read() {
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    const items = JSON.parse(stored);
    if (!Array.isArray(items) || items.some((item) =>
      !item || !Number.isInteger(item.id) || typeof item.title !== "string" ||
      typeof item.thumbnail !== "string" || !Number.isFinite(item.price) || item.price < 0 ||
      !Number.isInteger(item.quantity) || !Number.isInteger(item.minimum) ||
      !Number.isInteger(item.stock) || item.minimum < 1 ||
      item.quantity < item.minimum || item.quantity > item.stock
    )) throw new Error("Saved cart data is invalid.");
    return items;
  }

  function save(items) {
    localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new Event("cartchange"));
  }

  function add(product, quantity) {
    const minimum = product.minimumOrderQuantity ?? 1;
    if (!Number.isInteger(quantity) || quantity < minimum || quantity > product.stock) {
      throw new Error("The selected quantity is not available.");
    }
    const items = read();
    const existing = items.find((item) => item.id === product.id);
    const total = quantity + (existing ? existing.quantity : 0);
    if (total > product.stock) throw new Error("Adding this quantity would exceed available stock.");
    const item = {
      id: product.id,
      title: product.title,
      category: product.category,
      thumbnail: product.thumbnail,
      price: product.price,
      minimum,
      stock: product.stock,
      quantity: total,
    };
    if (existing) items.splice(items.indexOf(existing), 1, item);
    else items.push(item);
    sessionStorage.removeItem("shopshere-demo-receipt");
    save(items);
  }

  function setQuantity(id, quantity) {
    const items = read();
    const item = items.find((entry) => entry.id === id);
    if (!item) throw new Error("This product is no longer in the cart.");
    if (!Number.isInteger(quantity) || quantity < item.minimum || quantity > item.stock) {
      throw new Error("The selected quantity is not available.");
    }
    item.quantity = quantity;
    save(items);
  }

  function remove(id) {
    save(read().filter((item) => item.id !== id));
  }

  function totalCents(items) {
    return items.reduce((total, item) => total + Math.round(item.price * 100) * item.quantity, 0);
  }

  return { read, save, add, setQuantity, remove, totalCents };
})();
