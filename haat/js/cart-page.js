import { getSession } from "./auth.js";
import { getCart, saveCart, getCoupon, saveCoupon } from "./storage.js";
import { findProduct, cartQuantity, addToCart, decreaseQuantity, removeFromCart, couponDiscount, getCartTotals } from "./cart.js";
import { addWishlist } from "./wishlist.js";
import { placeOrder } from "./orders.js";
import { money, setText, askConfirm, showToast, removeWithUndo, onStoreChange } from "./ui.js";

const list = document.getElementById("cart-items");
const couponInput = document.getElementById("coupon");
const couponError = document.getElementById("coupon-error");
const initialUser = getSession();
let previousCoupon = initialUser ? getCoupon(initialUser.id) : "";

// Rebuild the item rows and order summary from the signed-in user's saved cart.
function renderCart() {
    const user = getSession();
    if (!user) return;
    const cart = getCart(user.id);
    const totals = getCartTotals(user.id);
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    // Remember the active control so keyboard focus can return to it after the redraw.
    const activeButton = document.activeElement;
    const activeRow = activeButton.closest(".cart-item");
    const activeId = activeRow ? activeRow.dataset.id : "";
    const activeClass = activeRow ? Array.from(activeButton.classList).find(c => ["plus", "minus", "remove", "move-wishlist"].includes(c)) : "";
    list.innerHTML = "";
    cart.forEach(function (item) {
        const product = findProduct(item.productId);
        if (!product) return;
        const row = document.getElementById("cart-item-template").content.cloneNode(true);
        row.querySelector(".cart-item").dataset.id = product.id;
        row.querySelector("img").src = product.image;
        row.querySelector("img").alt = product.name;
        row.querySelector(".product-name").textContent = product.name;
        row.querySelector(".unit-price").textContent = money(product.price);
        row.querySelector(".stock").textContent = product.stock + " in stock";
        row.querySelector(".quantity").textContent = item.quantity;
        row.querySelector(".item-total").textContent = money(product.price * item.quantity);
        row.querySelector(".plus").disabled = item.quantity >= product.stock;
        row.querySelector(".stock-message").textContent = item.quantity >= product.stock ? "Stock limit reached" : "";
        list.appendChild(row);
    });
    if (activeId && activeClass) {
        const button = list.querySelector('[data-id="' + activeId + '"] .' + activeClass);
        if (button && !button.disabled) button.focus();
    }
    document.getElementById("empty-cart").hidden = cart.length !== 0;
    document.getElementById("cart-layout").hidden = cart.length === 0;
    document.getElementById("clear-cart").hidden = cart.length === 0;
    setText("item-count", count + " items");
    setText("subtotal", money(totals.subtotal));
    setText("discount", "−" + money(totals.discount));
    setText("delivery", totals.delivery ? money(totals.delivery) : "Free");
    setText("grand-total", money(totals.total));
    setText("savings", totals.discount ? "You saved " + money(totals.discount) + " with your coupon." : "");
    const code = getCoupon(user.id);
    const valid = !!code && couponDiscount(code, totals.subtotal) !== null;
    document.getElementById("coupon-applied").hidden = !valid;
    if (valid) setText("coupon-message", code + " applied");
    // Check the previous coupon to explain when the subtotal falls below its minimum.
    if (previousCoupon && (!valid) && couponDiscount(previousCoupon, totals.subtotal) === null) {
        couponError.textContent = "Coupon removed: minimum order value not met.";
        couponError.hidden = false;
    }
    previousCoupon = code;
}

// Handle clicks on the list so newly rendered rows also support all cart actions.
list.addEventListener("click", function (event) {
    const button = event.target.closest("button");
    const row = event.target.closest(".cart-item");
    const user = getSession();
    if (!button || !row || !user) return;
    const id = Number(row.dataset.id);
    if (button.classList.contains("plus")) {
        if (!addToCart(user.id, id)) showToast("Stock limit reached.");
    } else if (button.classList.contains("minus")) {
        if (cartQuantity(user.id, id) === 1) {
            askConfirm("Remove item?", "Remove this product from your cart?", "Remove", function () {
                removeWithUndo(user.id, id);
            });
        } else decreaseQuantity(user.id, id);
    } else if (button.classList.contains("remove")) {
        removeWithUndo(user.id, id);
    } else if (button.classList.contains("move-wishlist")) {
        addWishlist(user.id, id);
        removeFromCart(user.id, id);
        showToast("Moved to wishlist.");
    }
});

// Clearing the cart also clears the coupon, so ask for confirmation first.
document.getElementById("clear-cart").addEventListener("click", function () {
    const user = getSession();
    if (!user) return;
    askConfirm("Clear your cart?", "This removes all items from your cart.", "Clear cart", function () {
        saveCart(user.id, []);
        saveCoupon(user.id, "");
        showToast("Cart cleared.");
    });
});

// Normalize the code and check the latest subtotal before saving it.
document.getElementById("coupon-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const user = getSession();
    if (!user) return;
    const code = couponInput.value.trim().toUpperCase();
    if (couponDiscount(code, getCartTotals(user.id).subtotal) === null) {
        couponError.textContent = "Invalid coupon or minimum order value not met. HAAT10: ₹1,000+, FLAT200: ₹2,000+.";
        couponError.hidden = false;
        return;
    }
    couponError.hidden = true;
    couponInput.value = "";
    saveCoupon(user.id, code);
});

document.getElementById("remove-coupon").addEventListener("click", function () {
    const user = getSession();
    if (!user) return;
    previousCoupon = "";
    couponError.hidden = true;
    saveCoupon(user.id, "");
});

// Pass the saved order number to the history page so it can show a confirmation.
document.getElementById("place-order").addEventListener("click", function () {
    const user = getSession();
    if (!user) return;
    const order = placeOrder(user.id);
    if (order) {
        window.location.href = "orders.html?placed=" + encodeURIComponent(order.number);
    } else showToast("Unable to place order. Check your cart and stock.");
});

renderCart();
onStoreChange(renderCart);
