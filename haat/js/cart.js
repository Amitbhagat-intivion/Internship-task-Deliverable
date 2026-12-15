import { products } from "./products.js";
import { getCart, saveCart, getCoupon, saveCoupon } from "./storage.js";

// Change these values to change delivery and coupon rules.
const FREE_DELIVERY = 999;
const DELIVERY_FEE = 49;

export function findProduct(id) {
    return products.find(function (product) {
        return product.id === Number(id);
    });
}

export function cartQuantity(userId, productId) {
    const item = getCart(userId).find(function (item) {
        return item.productId === productId;
    });
    return item ? item.quantity : 0;
}

// Return false if the requested quantity is not available.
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

export function cartSubtotal(userId) {
    return getCart(userId).reduce(function (total, item) {
        const product = findProduct(item.productId);
        return total + (product ? product.price * item.quantity : 0);
    }, 0);
}

// null means that the coupon is not valid for this subtotal.
export function couponDiscount(code, subtotal) {
    if (code === "HAAT10" && subtotal >= 1000) {
        return Math.min(Math.round(subtotal * 0.10), 500);
    }
    if (code === "FLAT200" && subtotal >= 2000) {
        return 200;
    }
    return null;
}

export function checkCoupon(userId) {
    const code = getCoupon(userId);
    if (code && couponDiscount(code, cartSubtotal(userId)) === null) {
        saveCoupon(userId, "");
    }
}

export function getCartTotals(userId) {
    const subtotal = cartSubtotal(userId);
    const code = getCoupon(userId);
    const discount = couponDiscount(code, subtotal) || 0;
    const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY ? 0 : DELIVERY_FEE;
    return { subtotal, discount, delivery, total: subtotal - discount + delivery };
}
