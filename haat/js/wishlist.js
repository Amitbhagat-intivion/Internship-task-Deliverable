import { getWishlist, saveWishlist } from "./storage.js";

// The wishlist stores only product IDs, not full product objects.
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

export function addWishlist(userId, productId) {
    const wishlist = getWishlist(userId);
    if (!wishlist.includes(productId)) {
        wishlist.push(productId);
        saveWishlist(userId, wishlist);
    }
}
