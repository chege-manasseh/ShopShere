const cartItems = document.getElementById("cart-items");
const cartError = document.getElementById("cart-error");
const checkoutLink = document.getElementById("checkout-link");

function renderCart() {
  try {
    const items = Cart.read();
    cartError.textContent = "";
    cartItems.replaceChildren();
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById("cart-count").textContent = `${count} ${count === 1 ? "item" : "items"}`;
    const total = `$${(Cart.totalCents(items) / 100).toFixed(2)}`;
    document.getElementById("cart-subtotal").textContent = total;
    document.getElementById("cart-total").textContent = total;
    checkoutLink.hidden = items.length === 0;
    if (!items.length) cartItems.textContent = "Your cart is empty.";
    items.forEach((item) => {
      const row = document.createElement("article");
      row.className = "cart-item";
      const image = document.createElement("img");
      image.src = item.thumbnail;
      image.alt = item.title;
      const description = document.createElement("div");
      const category = document.createElement("p");
      category.className = "summary-note";
      category.textContent = item.category || "Product";
      const title = document.createElement("h3");
      title.textContent = item.title;
      description.append(category, title);
      const controls = document.createElement("div");
      controls.className = "cart-quantity";
      const decrease = document.createElement("button");
      decrease.type = "button";
      decrease.textContent = "−";
      decrease.setAttribute("aria-label", `Decrease quantity of ${item.title}`);
      decrease.disabled = item.quantity <= item.minimum;
      const quantity = document.createElement("span");
      quantity.textContent = item.quantity;
      const increase = document.createElement("button");
      increase.type = "button";
      increase.textContent = "+";
      increase.setAttribute("aria-label", `Increase quantity of ${item.title}`);
      increase.disabled = item.quantity >= item.stock;
      const update = (value) => {
        try { Cart.setQuantity(item.id, value); }
        catch (error) { cartError.textContent = error.message; }
      };
      decrease.addEventListener("click", () => update(item.quantity - 1));
      increase.addEventListener("click", () => update(item.quantity + 1));
      controls.append(decrease, quantity, increase);
      const price = document.createElement("strong");
      price.textContent = `$${(Math.round(item.price * 100) * item.quantity / 100).toFixed(2)}`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-item";
      remove.textContent = "×";
      remove.setAttribute("aria-label", `Remove ${item.title}`);
      remove.addEventListener("click", () => {
        try { Cart.remove(item.id); }
        catch (error) { cartError.textContent = error.message; }
      });
      row.append(image, description, controls, price, remove);
      cartItems.appendChild(row);
    });
  } catch (error) {
    console.error("Could not display cart:", error);
    cartError.textContent = "Could not read the cart. Check your browser storage.";
    checkoutLink.hidden = true;
  }
}

window.addEventListener("cartchange", renderCart);
window.addEventListener("storage", renderCart);
renderCart();
