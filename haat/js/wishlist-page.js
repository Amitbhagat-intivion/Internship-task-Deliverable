import { getSession } from "./auth.js";
import { getWishlist } from "./storage.js";
import { products } from "./products.js";
import { createProductCard, bindProductGrid, onStoreChange } from "./ui.js";

const grid = document.getElementById("wishlist-grid");

function renderWishlist() {
    const user = getSession();
    if (!user) return;
    const wishlist = getWishlist(user.id);
    const items = products.filter(product => wishlist.includes(product.id));
    const oldIds = Array.from(grid.children).map(card => Number(card.dataset.id));
    // Only rebuild the grid when items are added or removed.
    if (oldIds.join(",") !== items.map(product => product.id).join(",")) {
        grid.innerHTML = "";
        items.forEach(function (product) {
            grid.appendChild(createProductCard(product));
        });
    }
    document.getElementById("wishlist-count").textContent = items.length + " saved items";
    document.getElementById("empty-wishlist").hidden = items.length !== 0;
}

renderWishlist();
bindProductGrid(grid, true);
onStoreChange(renderWishlist);
