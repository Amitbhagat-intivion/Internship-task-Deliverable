// Every user's shopping data has a different key in localStorage.
function readArray(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        if (data === null) return [];
        if (Array.isArray(data)) return data;
        throw new Error("Invalid stored data");
    } catch (error) {
        // Never overwrite a damaged account list during registration.
        if (key === "haat_users") throw error;
        return [];
    }
}

export function getUsers() {
    return readArray("haat_users");
}

export function saveUsers(users) {
    localStorage.setItem("haat_users", JSON.stringify(users));
}

export function getCart(userId) {
    return readArray("haat_cart_" + userId);
}

export function saveCart(userId, cart) {
    localStorage.setItem("haat_cart_" + userId, JSON.stringify(cart));
    window.dispatchEvent(new Event("haat-change"));
}

export function getWishlist(userId) {
    return readArray("haat_wishlist_" + userId);
}

export function saveWishlist(userId, wishlist) {
    localStorage.setItem("haat_wishlist_" + userId, JSON.stringify(wishlist));
    window.dispatchEvent(new Event("haat-change"));
}

export function getOrders(userId) {
    return readArray("haat_orders_" + userId);
}

export function saveOrders(userId, orders) {
    localStorage.setItem("haat_orders_" + userId, JSON.stringify(orders));
    window.dispatchEvent(new Event("haat-change"));
}

export function getCoupon(userId) {
    return localStorage.getItem("haat_coupon_" + userId) || "";
}

export function saveCoupon(userId, code) {
    if (code) {
        localStorage.setItem("haat_coupon_" + userId, code);
    } else {
        localStorage.removeItem("haat_coupon_" + userId);
    }
    window.dispatchEvent(new Event("haat-change"));
}
