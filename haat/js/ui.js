import { products } from "./products.js";
import { getSession } from "./auth.js";
import { cartQuantity, addToCart, decreaseQuantity, removeFromCart, getCartTotals } from "./cart.js";
import { toggleWishlist, removeWishlist } from "./wishlist.js";

import {
    getCart,
    getWishlist,
    getOrders
} from "./storage.js";

// Build the shared navigation and search form before page scripts attach their listeners.
export function renderHeader() {
    const header = document.getElementById("store-header");

    header.innerHTML = `
        <div class="header-row">

            <a class="logo" href="index.html">
                haat<span>.</span>
            </a>

            <form class="search" action="products.html" method="get">

                <input type="search" name="q"
                    placeholder="Search products by name..."
                    aria-label="Search products">

                <button class="btn" type="submit">
                    Search
                </button>

            </form>

            <div class="user-info">
                Hello, <span id="user-name">User</span>
                <br>
                <small id="user-email"></small>
            </div>

            <button type="button" class="outline" id="logout">
                Log out
            </button>

            <a href="cart.html" class="cart-link">
                Cart (<span id="cart-count">0</span>)
            </a>

        </div>

        <nav>
            <a href="index.html">Home</a>
            <a href="products.html">Products</a>
            <a href="wishlist.html">Wishlist</a>
            <a href="orders.html">My orders</a>
            <a href="cart.html">Cart</a>
        </nav>
    `;

    let currentPage = window.location.pathname.split("/").pop();

    if (currentPage === "") {
        currentPage = "index.html";
    }

    // Keep Products highlighted while the user views an individual item.
    if (currentPage === "product.html") {
        currentPage = "products.html";
    }

    const links = header.querySelectorAll("nav a");

    links.forEach(function (link) {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");

            link.setAttribute("aria-current", "page");
        }
    });
}

// Fill the header on every store page and use local time for the home page greeting.
export function renderUser(user) {
    document.getElementById("user-name").textContent = user.name;

    document.getElementById("user-email").textContent = user.email;

    const greetingName = document.getElementById("greeting-name");

    const greetingTime = document.getElementById("greeting-time");

    if (greetingName && greetingTime) {
        const hour = new Date().getHours();

        let greeting;

        if (hour < 12) {
            greeting = "Good morning";
        } else if (hour < 17) {
            greeting = "Good afternoon";
        } else {
            greeting = "Good evening";
        }

        greetingName.textContent = user.name;

        greetingTime.textContent = greeting;
    }
}

// Count every unit in the cart badge, including multiple units of the same product.
export function renderStats(user) {
    const cart = getCart(user.id);
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    setText("cart-count", count);
    // The home page shows the cart value after coupons and before delivery.
    if (document.getElementById("items-count")) {
        const totals = getCartTotals(user.id);
        setText("items-count", count);
        setText("cart-total", money(totals.subtotal - totals.discount));
        setText("wishlist-count", getWishlist(user.id).length);
        setText("orders-count", getOrders(user.id).length);
    }
}

// Clone the page's card template and attach the product ID for later button clicks.
export function createProductCard(product) {
    const template = document.getElementById("product-template");

    const card = template.content.cloneNode(true);

    card.querySelector(".product-card").dataset.id = product.id;

    card.querySelector("img").src = product.image;
    card.querySelector("img").alt = product.name;

    card.querySelector(".product-link").href =
        "product.html?id=" + product.id;

    card.querySelector(".category").textContent =
        product.category.replaceAll("-", " ");

    card.querySelector(".product-name").textContent =
        product.name;

    card.querySelector(".description").textContent =
        product.description;

    card.querySelector(".rating").innerHTML = getRatingStars(product.rating);
    card.querySelector(".rating").setAttribute("aria-label", "Rating " + product.rating + " out of 5");


    card.querySelector(".price").textContent =
        money(product.price);

    card.querySelector(".mrp").textContent =
        money(product.mrp);

    const discount = Math.round(
        (product.mrp - product.price) / product.mrp * 100
    );

    card.querySelector(".discount").textContent =
        discount + "% off";

    const stock = card.querySelector(".stock");
    const addButton = card.querySelector(".add-cart");

    if (product.stock > 0) {
        stock.textContent = "In stock";
    } else {
        stock.textContent = "Out of stock";
        stock.classList.add("out-of-stock");

        addButton.textContent = "Out of stock";
    }

    updateCard(card.querySelector(".product-card"), product);

    return card;
}

// Round the stars to the nearest half while keeping the numeric rating beside them.
export function getRatingStars(rating) {
    rating = Math.min(5, Math.max(0, Number(rating) || 0));

    const rounded = Math.round(rating * 2) / 2;

    const fullStars = Math.floor(rounded);

    const halfStar = rounded % 1 !== 0;

    const emptyStars = 5 - fullStars - Number(halfStar);

    let stars = "★".repeat(fullStars);

    if (halfStar) {
        stars += '<span class="half-star">★</span>';
    }

    stars += "☆".repeat(emptyStars);

    return stars + " " + rating;
}

// Display whole rupees with Indian digit grouping throughout the store.
export function money(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency", currency: "INR", maximumFractionDigits: 0
    }).format(amount);
}

export function setText(id, value) {
    document.getElementById(id).textContent = value;
}

// Update buttons without recreating cards, so keyboard focus is preserved.
function updateCard(card, product) {
    const user = getSession();
    if (!user) return;
    const quantity = cartQuantity(user.id, product.id);
    const saved = getWishlist(user.id).includes(product.id);
    const heart = card.querySelector(".heart");
    heart.textContent = saved ? "♥" : "♡";
    heart.classList.toggle("active", saved);
    heart.setAttribute("aria-pressed", String(saved));
    const add = card.querySelector(".add-cart");
    const stepper = card.querySelector(".stepper");
    const wishlistPage = !!document.getElementById("wishlist-grid");
    const addHadFocus = document.activeElement === add;
    const stepperHadFocus = stepper.contains(document.activeElement);
    // Wishlist cards keep the Move to cart button even when the cart contains this product.
    add.hidden = quantity > 0 && !wishlistPage;
    add.disabled = quantity >= product.stock;
    add.textContent = product.stock === 0 ? "Out of stock" :
        wishlistPage ? "Move to cart" : "Add to cart";
    stepper.hidden = quantity === 0 || wishlistPage;
    stepper.querySelector(".quantity").textContent = quantity + " in cart";
    stepper.querySelector(".plus").disabled = quantity >= product.stock;
    if (addHadFocus && add.hidden) stepper.querySelector(".minus").focus();
    if (stepperHadFocus && stepper.hidden && !add.disabled) add.focus();
}

// Refresh after local edits, this user's changes in other tabs, or a return from history.
export function onStoreChange(callback) {
    window.addEventListener("haat-change", callback);
    window.addEventListener("storage", function (event) {
        const user = getSession();
        if (!user) return;
        if (["haat_cart_", "haat_wishlist_", "haat_orders_", "haat_coupon_"].some(function (key) {
            return event.key === key + user.id;
        })) callback();
    });
    window.addEventListener("pageshow", function (event) {
        if (event.persisted && getSession()) callback();
    });
}

// Reuse the cart's dialog or create one on pages that only have a product grid.
export function askConfirm(title, message, buttonText, action) {
    let dialog = document.getElementById("confirm-dialog");
    if (!dialog) {
        dialog = document.createElement("dialog");
        dialog.id = "confirm-dialog";
        dialog.innerHTML = `
            <h2 id="dialog-title"></h2>
            <p id="dialog-message"></p>
            <div class="dialog-actions">
                <button type="button" class="outline" id="cancel">Cancel</button>
                <button type="button" class="btn danger-btn" id="confirm">Remove</button>
            </div>`;
        document.body.appendChild(dialog);
    }
    dialog.setAttribute("aria-labelledby", "dialog-title");
    dialog.setAttribute("aria-describedby", "dialog-message");
    setText("dialog-title", title);
    setText("dialog-message", message);
    setText("confirm", buttonText);
    setText("cancel", "Cancel");
    document.getElementById("cancel").onclick = function () { dialog.close(); };
    document.getElementById("confirm").onclick = function () {
        dialog.close();
        if (getSession()) action();
    };
    dialog.showModal();
}

let toastTimer;
// Each message replaces the previous timer and offers Undo only when an action is supplied.
export function showToast(message, undoAction) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    clearTimeout(toastTimer);
    setText("toast-message", message);
    let undo = document.getElementById("undo");
    if (!undo) {
        undo = document.createElement("button");
        undo.id = "undo";
        undo.type = "button";
        undo.className = "text-btn";
        undo.textContent = "Undo";
        toast.appendChild(undo);
    }
    undo.hidden = !undoAction;
    undo.onclick = function () {
        clearTimeout(toastTimer);
        toast.hidden = true;
        if (getSession() && undoAction) undoAction();
    };
    toast.hidden = false;
    toastTimer = setTimeout(function () { toast.hidden = true; }, 5000);
}

// Restore the removed quantity through the normal stock check in case the cart changed.
export function removeWithUndo(userId, id) {
    const item = removeFromCart(userId, id);
    if (!item) return;
    showToast("Item removed.", function () {
        if (addToCart(userId, id, item.quantity)) {
            showToast("Item restored.");
        } else {
            showToast("Not enough stock to restore this item.");
        }
    });
}

// Listen on the grid so product cards added after a search or page change also work.
export function bindProductGrid(grid, moveToCart = false) {
    grid.addEventListener("click", function (event) {
        const button = event.target.closest("button");
        const card = event.target.closest(".product-card");
        const user = getSession();
        if (!button || !card || !user) return;
        const id = Number(card.dataset.id);
        if (button.classList.contains("heart")) {
            const saved = toggleWishlist(user.id, id);
            showToast(saved ? "Saved to wishlist." : "Removed from wishlist.");
        } else if (button.classList.contains("add-cart") || button.classList.contains("plus")) {
            // Keep the item on the wishlist if there is no stock left to add.
            if (addToCart(user.id, id)) {
                if (moveToCart) removeWishlist(user.id, id);
                showToast(moveToCart ? "Moved to cart." : "Added to cart.");
            } else {
                showToast("Not enough stock.");
            }
        } else if (button.classList.contains("minus")) {
            if (cartQuantity(user.id, id) === 1) {
                askConfirm("Remove item?", "Remove this item from your cart?", "Remove", function () {
                    removeWithUndo(user.id, id);
                });
            } else {
                decreaseQuantity(user.id, id);
            }
        }
    });
    // Refresh the controls on visible cards without rebuilding the grid.
    onStoreChange(function () {
        grid.querySelectorAll(".product-card").forEach(function (card) {
            const product = products.find(function (product) {
                return product.id === Number(card.dataset.id);
            });
            if (product) updateCard(card, product);
        });
    });
}
