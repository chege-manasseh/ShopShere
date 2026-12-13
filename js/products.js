// mock data before calling the url
// const products = [
//   {
//     id: 1,
//     title: "Essence Mascara Lash Princess",
//     category: "Beauty",
//     brand: "Essence",
//     price: 9.99,
//     discountPercentage: 10.48,
//     rating: 2.56,
//     reviewCount: 3,
//     stock: 99,
//     availabilityStatus: "In Stock",
//     thumbnail: "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp",
//     images: [
//       "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp",
//       "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp",
//     ],
//     description: "The Essence Mascara Lash Princess is a popular mascara known for its volumizing and lengthening effects. Achieve dramatic lashes with this long-lasting and cruelty-free formula.",
//     sku: "BEA-ESS-ESS-001",
//     tags: ["beauty", "mascara"],
//     weight: 4,
//     dimensions: { width: 15.14, height: 13.08, depth: 22.99 },
//     warrantyInformation: "1 week warranty",
//     shippingInformation: "Ships in 3-5 business days",
//     returnPolicy: "No return policy",
//     minimumOrderQuantity: 48,
//     meta: {
//       createdAt: "2025-10-09T14:47:01.588Z",
//       updatedAt: "2026-05-23T11:27:41.868Z",
//       barcode: "5784719087687",
//       qrCode: "https://cdn.dummyjson.com/public/qr-code.png",
//     },
//     reviews: [
//       { rating: 3, comment: "Would not recommend!", date: "2025-04-30T09:41:02.053Z", reviewerName: "Eleanor Collins" },
//       { rating: 4, comment: "Very satisfied!", date: "2025-04-30T09:41:02.053Z", reviewerName: "Lucas Gordon" },
//       { rating: 5, comment: "Highly impressed!", date: "2025-04-30T09:41:02.053Z", reviewerName: "Eleanor Collins" },
//     ],
//   },
//   {
//     id: 2,
//     title: "Classic Leather Tote",
//     category: "Bags",
//     brand: "ShopShere",
//     price: 4500,
//     discountPercentage: 10,
//     rating: 4.5,
//     reviewCount: 24,
//     stock: 12,
//     availabilityStatus: "In Stock",
//     thumbnail: "assets/handbag.png",
//   },
//   {
//     id: 3,
//     title: "Minimalist White Sneakers",
//     category: "Shoes",
//     brand: "ShopShere",
//     price: 3800,
//     discountPercentage: 0,
//     rating: 4.3,
//     reviewCount: 18,
//     stock: 8,
//     availabilityStatus: "In Stock",
//     thumbnail: "assets/sneakers.png",
//   },
//   {
//     id: 4,
//     title: "Canvas Crossbody Bag",
//     category: "Bags",
//     brand: "ShopShere",
//     price: 2200,
//     discountPercentage: 0,
//     rating: 4.2,
//     reviewCount: 12,
//     stock: 10,
//     availabilityStatus: "In Stock",
//     thumbnail: "assets/handbag.png",
//   },
//   {
//     id: 5,
//     title: "Chronograph Wristwatch",
//     category: "Accessories",
//     brand: "ShopShere",
//     price: 6500,
//     discountPercentage: 15,
//     rating: 4.7,
//     reviewCount: 31,
//     stock: 5,
//     availabilityStatus: "In Stock",
//     thumbnail: "assets/bestsellers.png",
//   },
// ];
 
//array to store the products
let products=[];
let catalogLoaded = false;

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const image = document.createElement("img");
  image.src = product.thumbnail;
  image.alt = product.title;

  const imageArea = document.createElement("div");
  imageArea.className = "product-image";
  imageArea.appendChild(image);
  if (product.discountPercentage > 0) {
    const discount = document.createElement("span");
    discount.className = "product-discount-badge";
    discount.textContent = `${product.discountPercentage}% off`;
    imageArea.appendChild(discount);
  }

  const info = document.createElement("div");
  info.className = "card-info";

  function addText(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    info.appendChild(element);
  }

  addText("p", product.brand || product.category, "product-meta");
  addText("h3", product.title);
  info.appendChild(createRating(product.rating, product.reviewCount));
  addText("p", `$${product.price.toFixed(2)}`, "product-price");
  addText("p", `${product.availabilityStatus} · ${product.stock} in stock`, "product-meta");

  const viewButton = document.createElement("button");
  viewButton.type = "button";
  viewButton.className = "view-product";
  viewButton.textContent = "View details";
  viewButton.setAttribute("aria-label", `View details for ${product.title}`);
  viewButton.addEventListener("click", () => openProductDetails(product));
  info.appendChild(viewButton);

  card.append(imageArea, info);
  return card;
}

const productGrid = document.getElementById("product-grid");
const filterForm = document.getElementById("filters-form");
const productCount = document.getElementById("product-count");
const productError = document.getElementById("product-error");
const searchInput = document.querySelector(".search-input");
const sortSelect = document.getElementById("sort-select");
const categoryFilter = document.getElementById("filter-category");
const brandFilter = document.getElementById("filter-brand");
const minimumPrice = document.getElementById("filter-min-price");
const maximumPrice = document.getElementById("filter-max-price");
const ratingFilter = document.getElementById("filter-rating");
const stockFilter = document.getElementById("filter-stock");
const discountFilter = document.getElementById("filter-discount");

function renderProducts(items) {
  productGrid.replaceChildren(...items.map(createProductCard));
  productCount.textContent = `${items.length} ${items.length === 1 ? "product" : "products"} found`;
}

function updateProducts() {
  if (!catalogLoaded) return;
  const min = minimumPrice.value === "" ? 0 : Number(minimumPrice.value);
  const max = maximumPrice.value === "" ? Infinity : Number(maximumPrice.value);
  if (!minimumPrice.validity.valid || !maximumPrice.validity.valid || min > max) {
    productError.textContent = "Enter a valid price range with the minimum no greater than the maximum.";
    productGrid.replaceChildren();
    productCount.textContent = "No products shown";
    return;
  }
  productError.textContent = "";
  const query = searchInput.value.trim().toLowerCase();
  const filtered = products.filter((product) =>
    (!categoryFilter.value || product.category === categoryFilter.value) &&
    (!brandFilter.value || product.brand === brandFilter.value) &&
    product.price >= min && product.price <= max &&
    product.rating >= Number(ratingFilter.value) &&
    (!stockFilter.checked || product.stock > 0) &&
    (!discountFilter.checked || product.discountPercentage > 0) &&
    [product.title, product.brand, product.category, ...(product.tags || [])]
      .some((value) => typeof value === "string" && value.toLowerCase().includes(query))
  );
  const sorters = {
    newest: (a, b) => (Date.parse(b.meta?.createdAt) || 0) - (Date.parse(a.meta?.createdAt) || 0),
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    name: (a, b) => a.title.localeCompare(b.title),
  };
  filtered.sort(sorters[sortSelect.value]);
  renderProducts(filtered);
}

function populateFilter(select, values) {
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b)).forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}

filterForm.addEventListener("input", updateProducts);
filterForm.addEventListener("submit", (event) => event.preventDefault());
document.getElementById("clear-filters").addEventListener("click", () => {
  filterForm.reset();
  updateProducts();
});
document.querySelector(".sort-form").addEventListener("submit", (event) => event.preventDefault());
searchInput.addEventListener("input", updateProducts);
sortSelect.addEventListener("change", updateProducts);
searchInput.value = new URLSearchParams(location.search).get("search") || "";

async function loadProducts() {
  try {
    const response = await fetch("https://dummyjson.com/products?limit=0");
    if (!response.ok) throw new Error(`Products request failed: ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.products)) throw new Error("Invalid product response.");
    products = data.products.map((product) => ({
      ...product,
      reviewCount: product.reviews?.length ?? 0,
    }));
    populateFilter(categoryFilter, products.map((product) => product.category));
    populateFilter(brandFilter, products.map((product) => product.brand));
    catalogLoaded = true;
    updateProducts();
  } catch (error) {
    console.error("Could not load products:", error);
    productCount.textContent = "";
    productError.textContent = "Could not load products. Please refresh the page to try again.";
  }
}
loadProducts();
