if (!document.querySelector('link[href="css/header.css"]')) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "css/header.css";
  document.head.appendChild(link);
}

document.addEventListener("DOMContentLoaded", () => {
  const placeholder = document.getElementById("header");
  if (!placeholder) return;

  fetch("header.html")
    .then((response) => {
      if (!response.ok) throw new Error("Could not load header.html");
      return response.text();
    })
    .then((html) => {
      const header = new DOMParser()
        .parseFromString(html, "text/html")
        .querySelector("header");
      if (!header) throw new Error("No header found in header.html");
      placeholder.replaceChildren(header);

      const cartLink = header.querySelector(".cart-link");
      function updateCartCount() {
        try {
          const count = Cart.read().reduce((sum, item) => sum + item.quantity, 0);
          cartLink.querySelector(".cart-count").textContent = count;
          cartLink.setAttribute("aria-label", `Cart, ${count} ${count === 1 ? "item" : "items"}`);
        } catch (error) {
          console.error("Could not read cart:", error);
          cartLink.querySelector(".cart-count").textContent = "!";
          cartLink.setAttribute("aria-label", "Cart unavailable");
        }
      }
      updateCartCount();
      window.addEventListener("cartchange", updateCartCount);
      window.addEventListener("storage", updateCartCount);

      const searchBtn = document.getElementById("search-btn");
      if (searchBtn) {
        searchBtn.addEventListener("click", () => {
          const query = prompt("Search ShopShere products:");
          if (query) {
            window.location.href = `products.html?search=${encodeURIComponent(query)}`;
          }
        });
      }
    })
    .catch((err) => console.error(err));
});
