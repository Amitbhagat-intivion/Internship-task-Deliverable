import { getCart, saveCart, getOrders, saveOrders, getCoupon, saveCoupon } from "./storage.js";
import { findProduct, getCartTotals, checkCoupon } from "./cart.js";

export function placeOrder(userId) {
    const cart = getCart(userId);
    if (!cart.length) return null;

    // Save a copy of the price and name at the time of purchase.
    const items = [];
    for (const item of cart) {
        const product = findProduct(item.productId);
        if (!product || item.quantity < 1 || item.quantity > product.stock) return null;
        items.push({
            productId: product.id,
            name: product.name,
            image: product.image,
            price: product.price,
            quantity: item.quantity
        });
    }

    checkCoupon(userId);
    const totals = getCartTotals(userId);
    const order = {
        number: "HAAT-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
        date: new Date().toISOString(),
        items: items,
        coupon: getCoupon(userId),
        subtotal: totals.subtotal,
        discount: totals.discount,
        delivery: totals.delivery,
        total: totals.total
    };
    const orders = getOrders(userId);
    orders.unshift(order);
    saveOrders(userId, orders);
    saveCart(userId, []);
    saveCoupon(userId, "");
    return order;
}
