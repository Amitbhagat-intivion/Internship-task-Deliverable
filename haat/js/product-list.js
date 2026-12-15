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

// Change this number to change products shown per page.
const PAGE_SIZE = 12;
const SEARCH_DELAY = 300;
let search = "";
let category = "all";
let sort = "featured";
let page = 1;
let searchTimer;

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

function applySearch() {
    clearTimeout(searchTimer);
    const value = searchInput.value.trim();
    if (value === search) return;
    search = value;
    page = 1;
    renderProducts();
    saveURL();
}

searchInput.addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applySearch, SEARCH_DELAY);
});
searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    applySearch();
});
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
    const current = pagination.querySelector(".selected");
    if (current) current.focus();
});
window.addEventListener("popstate", function () {
    clearTimeout(searchTimer);
    readURL();
    renderProducts();
});

readURL();
renderProducts();
saveURL(true);
bindProductGrid(grid);
