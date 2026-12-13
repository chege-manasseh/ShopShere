function createRating(rating, reviewCount) {
  const container = document.createElement("p");
  container.className = "product-rating";
  container.setAttribute("aria-label", `${rating} out of 5, ${reviewCount} reviews`);

  const stars = document.createElement("span");
  stars.className = "rating-stars";
  stars.setAttribute("aria-hidden", "true");
  stars.textContent = "★★★★★";

  const filled = document.createElement("span");
  filled.className = "rating-stars-filled";
  filled.style.width = `${Math.max(0, Math.min(5, rating)) * 20}%`;
  filled.textContent = "★★★★★";
  stars.appendChild(filled);

  const score = document.createElement("span");
  score.setAttribute("aria-hidden", "true");
  score.textContent = `${rating} (${reviewCount})`;
  container.append(stars, score);
  return container;
}

let dialogRequest;

async function getProductDialog() {
  if (!dialogRequest) {
    dialogRequest = fetch("product-details.html")
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load product details: ${response.status}`);
        return response.text();
      })
      .then((html) => {
        const dialog = new DOMParser()
          .parseFromString(html, "text/html")
          .querySelector(".product-dialog");
        if (!dialog) throw new Error("Product details dialog is missing");
        document.body.appendChild(dialog);
        dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
        dialog.addEventListener("keydown", (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            dialog.close();
          }
        });
        return dialog;
      })
      .catch((error) => {
        dialogRequest = null;
        throw error;
      });
  }
  return dialogRequest;
}

async function openProductDetails(product) {
  const errorMessage = document.getElementById("product-error");
  errorMessage.textContent = "";
  try {
    const dialog = await getProductDialog();
    const images = product.images && product.images.length ? product.images : [product.thumbnail];
    let imageIndex = 0;
    const image = dialog.querySelector(".gallery-current");
    const position = dialog.querySelector(".gallery-position");
    const thumbnails = dialog.querySelector(".gallery-thumbnails");
    const previous = dialog.querySelector(".gallery-previous");
    const next = dialog.querySelector(".gallery-next");

    dialog.querySelector("#dialog-title").textContent = `Quick view — ${product.title}`;
    thumbnails.replaceChildren();

    function showImage(index) {
      imageIndex = (index + images.length) % images.length;
      image.src = images[imageIndex];
      image.alt = `${product.title}, image ${imageIndex + 1} of ${images.length}`;
      position.textContent = `${imageIndex + 1} / ${images.length}`;
      [...thumbnails.children].forEach((button, buttonIndex) => {
        button.setAttribute("aria-pressed", String(buttonIndex === imageIndex));
      });
    }

    images.forEach((source, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gallery-thumbnail";
      button.setAttribute("aria-label", `Show image ${index + 1}`);
      const thumbnail = document.createElement("img");
      thumbnail.src = source;
      thumbnail.alt = "";
      button.appendChild(thumbnail);
      button.addEventListener("click", () => showImage(index));
      thumbnails.appendChild(button);
    });

    previous.disabled = images.length < 2;
    next.disabled = images.length < 2;
    previous.onclick = () => showImage(imageIndex - 1);
    next.onclick = () => showImage(imageIndex + 1);
    showImage(0);

    const details = dialog.querySelector(".dialog-details");
    details.replaceChildren();

    function addText(tag, text, className, parent = details) {
      const element = document.createElement(tag);
      element.textContent = text;
      if (className) element.className = className;
      parent.appendChild(element);
      return element;
    }

    if (product.brand) addText("p", product.brand, "product-meta");
    addText("h3", product.title);
    details.appendChild(createRating(product.rating, product.reviewCount));

    const priceRow = addText("div", "", "dialog-price-row");
    addText("span", `$${product.price.toFixed(2)}`, "dialog-price", priceRow);
    if (product.discountPercentage > 0) {
      addText("span", `${product.discountPercentage}% off`, "dialog-discount", priceRow);
    }
    addText("p", `${product.availabilityStatus} · ${product.stock} in stock`, "dialog-stock");
    if (product.description) addText("p", product.description, "dialog-description");

    const quantitySection = addText("div", "", "quantity-section");
    addText("p", "Quantity", "quantity-label", quantitySection);
    const quantityRow = addText("div", "", "quantity-row", quantitySection);
    const quantityControl = addText("div", "", "quantity-control", quantityRow);
    const decrease = addText("button", "−", "", quantityControl);
    decrease.type = "button";
    decrease.setAttribute("aria-label", "Decrease quantity");
    const quantity = addText("output", "", "", quantityControl);
    quantity.setAttribute("aria-label", "Quantity");
    const increase = addText("button", "+", "", quantityControl);
    increase.type = "button";
    increase.setAttribute("aria-label", "Increase quantity");
    const minimum = product.minimumOrderQuantity ?? 1;
    let selectedQuantity = minimum;
    function updateQuantity() {
      quantity.textContent = selectedQuantity;
      decrease.disabled = selectedQuantity <= minimum || product.stock < minimum;
      increase.disabled = selectedQuantity >= product.stock || product.stock < minimum;
    }
    decrease.addEventListener("click", () => {
      selectedQuantity -= 1;
      updateQuantity();
    });
    increase.addEventListener("click", () => {
      selectedQuantity += 1;
      updateQuantity();
    });
    updateQuantity();
    addText("span", `Min. order: ${minimum}`, "quantity-note", quantityRow);

    const actions = addText("div", "", "dialog-actions");
    const cart = addText("button", "Add to cart", "dialog-cart", actions);
    cart.type = "button";
    cart.disabled = product.stock < minimum;
    const wishlist = addText("button", "♡", "dialog-wishlist", actions);
    wishlist.type = "button";
    wishlist.disabled = true;
    wishlist.setAttribute("aria-label", "Wishlist unavailable");
    const cartMessage = addText("p", product.stock < minimum
      ? "The minimum order quantity exceeds the available stock."
      : "Wishlist coming soon.", "quantity-note");
    cartMessage.setAttribute("role", "status");
    cart.addEventListener("click", () => {
      try {
        Cart.add(product, selectedQuantity);
        cartMessage.textContent = "Added to cart.";
      } catch (error) {
        console.error("Could not add product to cart:", error);
        cartMessage.textContent = error.message || "Could not add product to cart.";
      }
    });

    const benefits = addText("div", "", "dialog-benefits");
    if (product.shippingInformation) addText("span", product.shippingInformation, "", benefits);
    if (product.returnPolicy) addText("span", product.returnPolicy, "", benefits);
    if (product.warrantyInformation) addText("span", product.warrantyInformation, "", benefits);

    const extraDetails = document.createElement("details");
    extraDetails.className = "extra-details";
    details.appendChild(extraDetails);
    addText("summary", "Product details", "", extraDetails);
    addText("p", `Product ID: ${product.id}`, "", extraDetails);
    addText("p", `Category: ${product.category}`, "", extraDetails);
    if (product.tags && product.tags.length) addText("p", `Tags: ${product.tags.join(", ")}`, "", extraDetails);
    if (product.sku) addText("p", `SKU: ${product.sku}`, "", extraDetails);
    if (product.weight != null) addText("p", `Weight: ${product.weight}`, "", extraDetails);
    if (product.dimensions) {
      const { width, height, depth } = product.dimensions;
      addText("p", `Dimensions: ${width} × ${height} × ${depth}`, "", extraDetails);
    }
    if (product.meta) {
      if (product.meta.barcode) addText("p", `Barcode: ${product.meta.barcode}`, "", extraDetails);
      if (product.meta.createdAt) addText("p", `Created: ${product.meta.createdAt.slice(0, 10)}`, "", extraDetails);
      if (product.meta.updatedAt) addText("p", `Updated: ${product.meta.updatedAt.slice(0, 10)}`, "", extraDetails);
      if (product.meta.qrCode) addText("p", `QR code: ${product.meta.qrCode}`, "", extraDetails);
    }

    const reviewSection = addText("section", "", "reviews-section");
    const reviewHeader = addText("div", "", "reviews-header", reviewSection);
    addText("h4", `Customer reviews (${product.reviewCount})`, "", reviewHeader);
    addText("span", `★ ${product.rating} out of 5`, "reviews-average", reviewHeader);
    if (product.reviews && product.reviews.length) {
      product.reviews.forEach((review) => {
        const date = review.date ? ` · ${review.date.slice(0, 10)}` : "";
        const row = addText("p", "", "review", reviewSection);
        addText("strong", review.reviewerName, "", row);
        const rating = addText("span", "★".repeat(review.rating) + "☆".repeat(5 - review.rating), "review-stars", row);
        rating.setAttribute("aria-label", `${review.rating} out of 5`);
        addText("span", `“${review.comment}”${date}`, "", row);
      });
    } else {
      addText("p", "Review details are not available in this demo.", "product-meta", reviewSection);
    }

    if (!dialog.open) dialog.showModal();
  } catch (error) {
    console.error("Could not display product details:", error);
    errorMessage.textContent = "Could not load product details. Please try again.";
  }
}