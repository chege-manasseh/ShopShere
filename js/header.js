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
