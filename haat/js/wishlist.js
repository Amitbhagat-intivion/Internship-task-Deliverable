import { getWishlist, saveWishlist } from "./storage.js";

// Toggle a product ID and return its new saved state for the heart button.
export function toggleWishlist(userId, productId) {
    const wishlist = getWishlist(userId);
    if (wishlist.includes(productId)) {
        removeWishlist(userId, productId);
        return false;
    }
    wishlist.push(productId);
    saveWishlist(userId, wishlist);
    return true;
}

export function removeWishlist(userId, productId) {
    const wishlist = getWishlist(userId).filter(function (id) {
        return id !== productId;
    });
    saveWishlist(userId, wishlist);
}

// Moving a cart item here twice should leave only one copy on the wishlist.
export function addWishlist(userId, productId) {
    const wishlist = getWishlist(userId);
    if (!wishlist.includes(productId)) {
        wishlist.push(productId);
        saveWishlist(userId, wishlist);
    }
}
