// Read a JSON array from localStorage. A missing key starts with an empty list.
function readArray(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        if (data === null) return [];
        if (Array.isArray(data)) return data;
        throw new Error("Invalid stored data");
    } catch (error) {
        // Report unreadable accounts so registration cannot overwrite the damaged list.
        if (key === "haat_users") throw error;
        return [];
    }
}

// All accounts share one list so registration can check for duplicate emails.
export function getUsers() {
    return readArray("haat_users");
}

export function saveUsers(users) {
    localStorage.setItem("haat_users", JSON.stringify(users));
}

// Include the user ID in each shopping key to keep accounts separate in this browser.
export function getCart(userId) {
    return readArray("haat_cart_" + userId);
}

export function saveCart(userId, cart) {
    localStorage.setItem("haat_cart_" + userId, JSON.stringify(cart));
    // Notify this tab directly because the browser sends storage events to other tabs.
    window.dispatchEvent(new Event("haat-change"));
}

// The wishlist stores product IDs so each card can use the latest catalogue details.
export function getWishlist(userId) {
    return readArray("haat_wishlist_" + userId);
}

export function saveWishlist(userId, wishlist) {
    localStorage.setItem("haat_wishlist_" + userId, JSON.stringify(wishlist));
    window.dispatchEvent(new Event("haat-change"));
}

// Orders include the item details and totals recorded at checkout.
export function getOrders(userId) {
    return readArray("haat_orders_" + userId);
}

export function saveOrders(userId, orders) {
    localStorage.setItem("haat_orders_" + userId, JSON.stringify(orders));
    window.dispatchEvent(new Event("haat-change"));
}

// Store one coupon code per user. An empty string means no coupon is active.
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
