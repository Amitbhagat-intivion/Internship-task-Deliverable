import { products } from "./products.js";
import { createProductCard, bindProductGrid } from "./ui.js";

const grid = document.getElementById("product-grid");
const productCount = document.getElementById("product-count");
const noProducts = document.getElementById("no-products");
const categoryFilters = document.getElementById("category-filters");
const sortInput = document.getElementById("sort");
const pagination = document.getElementById("pagination");
const searchForm = document.querySelector(".search");
const searchInput = searchForm.querySelector("input");

// PAGE_SIZE counts products per page and SEARCH_DELAY is the typing pause in milliseconds.
const PAGE_SIZE = 12;
const SEARCH_DELAY = 300;
let search = "";
let category = "all";
let sort = "featured";
let page = 1;
let searchTimer;

// Restore the view from a link, falling back to defaults for unknown filters.
function readURL() {
    const params = new URLSearchParams(window.location.search);
    search = params.get("q") || "";
    category = params.get("category") || "all";
    sort = params.get("sort") || "featured";
    page = Math.max(1, Math.floor(Number(params.get("page")) || 1));
    if (!products.some(product => product.category === category)) category = "all";
    if (!["featured", "price-asc", "price-desc", "rating", "name"].includes(sort)) sort = "featured";
    searchInput.value = search;
    sortInput.value = sort;
}

// Omit defaults from the URL. Replace the initial entry and keep later changes in history.
function saveURL(replace = false) {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (category !== "all") params.set("category", category);
    if (sort !== "featured") params.set("sort", sort);
    if (page !== 1) params.set("page", page);
    const url = "products.html" + (params.toString() ? "?" + params.toString() : "");
    if (replace) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
}

// Match both name and category, then sort the matches without changing catalogue order.
function getFilteredProducts() {
    const items = products.filter(function (product) {
        const nameMatches = product.name.toLowerCase().includes(search.toLowerCase());
        const categoryMatches = category === "all" || product.category === category;
        return nameMatches && categoryMatches;
    });
    if (sort === "price-asc") items.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") items.sort((a, b) => b.price - a.price);
    if (sort === "rating") items.sort((a, b) => b.rating - a.rating);
    if (sort === "name") items.sort((a, b) => a.name.localeCompare(b.name));
    return items;
}

function renderProducts() {
    const items = getFilteredProducts();
    // A link may request a page beyond the results. Use the last available page instead.
    const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
    page = Math.min(page, totalPages);
    const start = (page - 1) * PAGE_SIZE;
    const visible = items.slice(start, start + PAGE_SIZE);
    grid.innerHTML = "";
    visible.forEach(function (product) {
        grid.appendChild(createProductCard(product));
    });
    productCount.textContent = items.length ?
        "Showing " + (start + 1) + "–" + (start + visible.length) + " of " + items.length + " products" :
        "Showing 0 products";
    noProducts.hidden = items.length !== 0;
    categoryFilters.querySelectorAll("button").forEach(function (button) {
        const selected = button.dataset.category === category;
        button.classList.toggle("selected", selected);
        button.setAttribute("aria-pressed", String(selected));
    });
    // Rebuild page buttons only for results that span multiple pages.
    pagination.innerHTML = "";
    for (let i = 1; i <= totalPages && totalPages > 1; i++) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = i;
        button.dataset.page = i;
        if (i === page) {
            button.classList.add("selected");
            button.setAttribute("aria-current", "page");
        }
        pagination.appendChild(button);
    }
}

// Start at page one when the search term changes and ignore duplicate submissions.
function applySearch() {
    clearTimeout(searchTimer);
    const value = searchInput.value.trim();
    if (value === search) return;
    search = value;
    page = 1;
    renderProducts();
    saveURL();
}

// Wait for a pause in typing, but apply the search immediately on form submission.
searchInput.addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applySearch, SEARCH_DELAY);
});
searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    applySearch();
});
// Include any pending search text when the category or sort order changes.
categoryFilters.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-category]");
    if (!button) return;
    clearTimeout(searchTimer);
    search = searchInput.value.trim();
    category = button.dataset.category;
    page = 1;
    renderProducts();
    saveURL();
});
sortInput.addEventListener("change", function () {
    clearTimeout(searchTimer);
    search = searchInput.value.trim();
    sort = sortInput.value;
    page = 1;
    renderProducts();
    saveURL();
});
pagination.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-page]");
    if (!button) return;
    page = Number(button.dataset.page);
    renderProducts();
    saveURL();
    // Rendering replaced the clicked button, so focus its new counterpart.
    const current = pagination.querySelector(".selected");
    if (current) current.focus();
});
// Back and Forward restore the URL's filters without adding another history entry.
window.addEventListener("popstate", function () {
    clearTimeout(searchTimer);
    readURL();
    renderProducts();
});

readURL();
renderProducts();
saveURL(true);
bindProductGrid(grid);
