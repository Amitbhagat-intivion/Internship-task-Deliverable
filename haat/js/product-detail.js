import { getSession } from "./auth.js";
import { getWishlist } from "./storage.js";
import { findProduct, addToCart, cartQuantity } from "./cart.js";
import { toggleWishlist } from "./wishlist.js";
import { money, setText, getRatingStars, showToast, onStoreChange } from "./ui.js";

// A missing or unknown product ID shows a link back to the catalogue.
const id = Number(new URLSearchParams(location.search).get("id"));
const product = findProduct(id);

if (!product) {
    document.getElementById("not-found").hidden = false;
    document.getElementById("product-detail").hidden = true;
    document.getElementById("reviews-section").hidden = true;
    setText("breadcrumb-name", "Not found");
} else {
    showProduct();
}

// Fill the details and purchase panel from the same catalogue entry.
function showProduct() {
    setText("breadcrumb-name", product.name);
    setText("product-name", product.name);
    setText("brand", product.brand || product.category.replaceAll("-", " "));
    setText("description", product.description);
    setText("price", money(product.price));
    setText("buy-price", money(product.price));
    setText("mrp", money(product.mrp));
    setText("discount", Math.round((product.mrp - product.price) / product.mrp * 100) + "% off");
    setText("category", product.category.replaceAll("-", " "));
    setText("product-id", product.id);
    document.getElementById("rating").innerHTML = getRatingStars(product.rating);
    setText("review-rating", product.rating + " / 5");
    setText("review-count", "Catalogue rating");
    setText("reviews", "Individual reviews are not included in the saved catalogue.");

    // Wrap a single image in an array so the gallery can always loop over thumbnails.
    const images = product.images || [product.image];
    const mainImage = document.createElement("img");
    mainImage.src = images[0];
    mainImage.alt = product.name;
    document.getElementById("main-image").appendChild(mainImage);
    images.forEach(function (src, index) {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-label", "Show image " + (index + 1));
        const image = document.createElement("img");
        image.src = src;
        image.alt = product.name;
        button.appendChild(image);
        button.addEventListener("click", function () { mainImage.src = src; });
        document.getElementById("thumbnails").appendChild(button);
    });

    const quantity = document.getElementById("quantity");
    const addButton = document.getElementById("add-cart");
    const saveButton = document.getElementById("save-wishlist");

    // Limit the selection to stock left after counting the units already in the cart.
    function updateButtons() {
        const user = getSession();
        if (!user) return;
        const inCart = cartQuantity(user.id, id);
        const available = Math.max(0, product.stock - inCart);
        const oldQuantity = Number(quantity.value) || 1;
        quantity.innerHTML = "";
        for (let i = 1; i <= available; i++) {
            const option = document.createElement("option");
            option.value = i;
            option.textContent = i;
            quantity.appendChild(option);
        }
        // Keep the previous selection whenever the remaining stock allows it.
        if (available) quantity.value = Math.min(oldQuantity, available);
        quantity.disabled = available === 0;
        addButton.disabled = available === 0;
        setText("stock", product.stock ? product.stock + " in stock" : "Out of stock");
        document.getElementById("stock").classList.toggle("out-of-stock", !product.stock);
        setText("already-in-cart", inCart ? inCart + " already in your cart" : "");
        addButton.textContent = available ? "Add to cart" : "No more stock available";
        const saved = getWishlist(user.id).includes(id);
        saveButton.textContent = saved ? "♥ Remove from wishlist" : "♡ Save to wishlist";
        saveButton.setAttribute("aria-pressed", String(saved));
    }

    addButton.addEventListener("click", function () {
        const user = getSession();
        if (user && addToCart(user.id, id, Number(quantity.value))) {
            showToast("Added to cart.");
        } else showToast("Not enough stock.");
    });
    saveButton.addEventListener("click", function () {
        const user = getSession();
        if (!user) return;
        const saved = toggleWishlist(user.id, id);
        showToast(saved ? "Saved to wishlist." : "Removed from wishlist.");
    });
    updateButtons();
    // Refresh the controls if the cart or wishlist changes in this or another tab.
    onStoreChange(updateButtons);
}
