import { renderHeader, renderUser, renderStats } from "./ui.js";
import { protectPage, getSession, clearSession } from "./auth.js";

const INACTIVITY_LIMIT = 15 * 60 * 1000;
let timer;
let lastCheck = 0;
let leaving = false;

function logout(expired = false) {
    if (leaving) return;
    leaving = true;
    clearInterval(timer);
    clearSession();
    document.body.hidden = true;
    localStorage.setItem("haat_logout", (expired ? "expired-" : "logout-") + crypto.randomUUID());
    location.replace(expired ? "login.html?expired=1" : "login.html");
}

function checkSession() {
    if (leaving) return null;
    const session = protectPage();
    if (!session) {
        leaving = true;
        document.body.hidden = true;
        clearInterval(timer);
        return null;
    }
    const lastActivity = Number(localStorage.getItem("haat_activity_" + session.id));
    if (Date.now() - lastActivity >= INACTIVITY_LIMIT) {
        logout(true);
        return null;
    }
    return session;
}

// Check expiry before updating activity, at most once per second.
function updateActivity() {
    const now = Date.now();
    if (now - lastCheck < 1000) return;
    lastCheck = now;
    const session = checkSession();
    if (session) localStorage.setItem("haat_activity_" + session.id, now);
}

const user = checkSession();
if (user) {
    renderHeader();
    renderUser(user);
    renderStats(user);
    document.body.hidden = false;
    document.getElementById("logout").addEventListener("click", function () {
        logout();
    });
    document.addEventListener("click", updateActivity);
    document.addEventListener("mousemove", updateActivity);
    document.addEventListener("keydown", updateActivity);
    document.addEventListener("scroll", updateActivity);
    document.addEventListener("touchstart", updateActivity);
    timer = setInterval(checkSession, 1000);

    // Load this page's JavaScript only after the header and session are ready.
    const page = location.pathname.split("/").pop() || "index.html";
    const scripts = {
        "index.html": "./home.js",
        "products.html": "./product-list.js",
        "product.html": "./product-detail.js",
        "cart.html": "./cart-page.js",
        "wishlist.html": "./wishlist-page.js",
        "orders.html": "./orders-page.js"
    };
    if (scripts[page]) import(scripts[page]);

    // Image fallback if the remote catalogue image cannot be loaded.
    document.addEventListener("error", function (event) {
        if (event.target.tagName === "IMG" && !event.target.src.endsWith("image-unavailable.svg")) {
            event.target.src = "assets/image-unavailable.svg";
        }
    }, true);
}

// The localStorage logout signal is received by every other tab.
window.addEventListener("storage", function (event) {
    if (event.key === "haat_logout" && !getSession() && !leaving) {
        leaving = true;
        clearInterval(timer);
        document.body.hidden = true;
        const expired = (event.newValue || "").startsWith("expired-");
        location.replace(expired ? "login.html?expired=1" : "login.html");
    }
});

window.addEventListener("haat-change", function () {
    const session = getSession();
    if (session && !leaving) renderStats(session);
});
window.addEventListener("storage", function (event) {
    const session = getSession();
    if (!session || leaving) return;
    const keys = ["haat_cart_", "haat_wishlist_", "haat_orders_", "haat_coupon_"];
    if (keys.some(key => event.key === key + session.id)) renderStats(session);
});

// Hide cached pages and check the current session on return.
window.addEventListener("pagehide", function () {
    document.body.hidden = true;
});
window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    // A logged-out page can be restored from browser history.
    leaving = false;
    const session = checkSession();
    document.body.hidden = !session;
    if (session) {
        renderUser(session);
        renderStats(session);
        clearInterval(timer);
        timer = setInterval(checkSession, 1000);
    }
});
