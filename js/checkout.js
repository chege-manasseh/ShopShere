const checkoutForm = document.getElementById("checkout-form");
const checkoutError = document.getElementById("checkout-error");
const confirmation = document.getElementById("confirmation");
const confirmOrder = document.getElementById("confirm-order");
const receiptKey = "shopshere-demo-receipt";

function renderCheckout() {
  try {
    const items = Cart.read();
    const list = document.getElementById("checkout-items");
    list.replaceChildren();
    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "checkout-item";
      const image = document.createElement("img");
      image.src = item.thumbnail;
      image.alt = "";
      const description = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = item.title;
      const quantity = document.createElement("p");
      quantity.textContent = `Quantity: ${item.quantity}`;
      description.append(title, quantity);
      const price = document.createElement("strong");
      price.textContent = `$${(Math.round(item.price * 100) * item.quantity / 100).toFixed(2)}`;
      row.append(image, description, price);
      list.appendChild(row);
    });
    const total = `$${(Cart.totalCents(items) / 100).toFixed(2)}`;
    document.getElementById("checkout-subtotal").textContent = total;
    document.getElementById("checkout-total").textContent = total;
    confirmOrder.disabled = items.length === 0;
    checkoutForm.hidden = items.length === 0;
    document.getElementById("checkout-summary").hidden = items.length === 0;
    const receipt = sessionStorage.getItem(receiptKey);
    confirmation.hidden = items.length > 0;
    if (!items.length) {
      confirmation.textContent = receipt
        ? `Demo order confirmed locally. Total: ${receipt}. Nothing was paid or submitted for fulfillment.`
        : "Your cart is empty. Add items before checking out.";
    }
  } catch (error) {
    console.error("Could not display checkout:", error);
    checkoutError.textContent = "Could not read the cart. Check your browser storage.";
    confirmOrder.disabled = true;
    checkoutForm.hidden = true;
  }
}

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  checkoutError.textContent = "";
  try {
    const items = Cart.read();
    if (!items.length) throw new Error("Your cart is empty.");
    const total = `$${(Cart.totalCents(items) / 100).toFixed(2)}`;
    sessionStorage.setItem(receiptKey, total);
    try {
      Cart.save([]);
    } catch (error) {
      sessionStorage.removeItem(receiptKey);
      throw error;
    }
    checkoutForm.reset();
  } catch (error) {
    console.error("Could not confirm demo order:", error);
    checkoutError.textContent = "Could not confirm the demo order. Your cart has not been cleared.";
  }
});

window.addEventListener("cartchange", renderCheckout);
window.addEventListener("storage", renderCheckout);
renderCheckout();
