import { getSession } from "./auth.js";
import { getOrders } from "./storage.js";
import { money, setText, onStoreChange } from "./ui.js";

// Show this user's purchases in date order, with the most recent order first.
function renderOrders() {
    const user = getSession();
    if (!user) return;
    const orders = getOrders(user.id).sort(function (a, b) {
        return new Date(b.date) - new Date(a.date);
    });
    const list = document.getElementById("orders-list");
    list.innerHTML = "";
    setText("order-count", orders.length + " orders · newest first");
    document.getElementById("empty-orders").hidden = orders.length !== 0;
    // Show a confirmation only if the order number in the URL belongs to this user.
    const placed = new URLSearchParams(location.search).get("placed");
    const confirmation = document.getElementById("order-confirmation");
    confirmation.hidden = !orders.some(order => order.number === placed);
    if (!confirmation.hidden) confirmation.textContent = "Order placed successfully! " + placed;
    // Fill each order card with the quantities and prices saved at checkout.
    orders.forEach(function (order) {
        const card = document.getElementById("order-template").content.cloneNode(true);
        card.querySelector(".order-date").textContent = new Date(order.date).toLocaleDateString("en-IN");
        card.querySelector(".order-total").textContent = money(order.total);
        card.querySelector(".order-status").textContent = "Placed";
        card.querySelector(".order-number strong").textContent = order.number;
        card.querySelector(".order-coupon").textContent = order.coupon || "None";
        order.items.forEach(function (item) {
            const row = document.getElementById("order-item-template").content.cloneNode(true);
            row.querySelector("img").src = item.image;
            row.querySelector("img").alt = item.name;
            row.querySelector(".product-name").textContent = item.name;
            row.querySelector(".quantity").textContent = item.quantity;
            row.querySelector(".unit-price").textContent = money(item.price);
            row.querySelector(".item-total").textContent = money(item.price * item.quantity);
            card.querySelector(".order-items").appendChild(row);
        });
        list.appendChild(card);
    });
}

renderOrders();
onStoreChange(renderOrders);
