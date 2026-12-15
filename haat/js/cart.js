import { products } from "./products.js";
import { getCart, saveCart, getCoupon, saveCoupon } from "./storage.js";

// Delivery amounts and product prices are in whole rupees.
const FREE_DELIVERY = 999;
const DELIVERY_FEE = 49;

// IDs from URLs and HTML attributes are strings, while catalogue IDs are numbers.
export function findProduct(id) {
    return products.find(function (product) {
        return product.id === Number(id);
    });
}

// Treat a missing cart entry as zero when deciding how many more units can be added.
export function cartQuantity(userId, productId) {
    const item = getCart(userId).find(function (item) {
        return item.productId === productId;
    });
    return item ? item.quantity : 0;
}

// Add to the existing quantity only when the combined amount fits the stock limit.
export function addToCart(userId, productId, quantity = 1) {
    const product = findProduct(productId);
    if (!product || !Number.isInteger(quantity) || quantity < 1) return false;

    const cart = getCart(userId);
    const item = cart.find(function (item) {
        return item.productId === productId;
    });
    const oldQuantity = item ? item.quantity : 0;
    if (oldQuantity + quantity > product.stock) return false;

    if (item) {
        item.quantity += quantity;
    } else {
        cart.push({ productId: productId, quantity: quantity });
    }
    saveCart(userId, cart);
    checkCoupon(userId);
    return true;
}

// Return the removed item so Undo can restore its original quantity.
export function removeFromCart(userId, productId) {
    const cart = getCart(userId);
    const item = cart.find(function (item) {
        return item.productId === productId;
    });
    saveCart(userId, cart.filter(function (item) {
        return item.productId !== productId;
    }));
    checkCoupon(userId);
    return item;
}

// Stop at one so the page can ask for confirmation before removing the last unit.
export function decreaseQuantity(userId, productId) {
    const cart = getCart(userId);
    const item = cart.find(function (item) {
        return item.productId === productId;
    });
    if (!item || item.quantity <= 1) return;
    item.quantity--;
    saveCart(userId, cart);
    checkCoupon(userId);
}

// Price each row from the current catalogue and skip products that no longer exist.
export function cartSubtotal(userId) {
    return getCart(userId).reduce(function (total, item) {
        const product = findProduct(item.productId);
        return total + (product ? product.price * item.quantity : 0);
    }, 0);
}

// Return the discount in rupees, or null for an unknown code or an unmet minimum.
export function couponDiscount(code, subtotal) {
    if (code === "HAAT10" && subtotal >= 1000) {
        return Math.min(Math.round(subtotal * 0.10), 500);
    }
    if (code === "FLAT200" && subtotal >= 2000) {
        return 200;
    }
    return null;
}

// Remove a saved coupon when a cart change drops the subtotal below its minimum.
export function checkCoupon(userId) {
    const code = getCoupon(userId);
    if (code && couponDiscount(code, cartSubtotal(userId)) === null) {
        saveCoupon(userId, "");
    }
}

// Use the subtotal before discounts to decide whether delivery is free.
export function getCartTotals(userId) {
    const subtotal = cartSubtotal(userId);
    const code = getCoupon(userId);
    const discount = couponDiscount(code, subtotal) || 0;
    const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY ? 0 : DELIVERY_FEE;
    return { subtotal, discount, delivery, total: subtotal - discount + delivery };
}
