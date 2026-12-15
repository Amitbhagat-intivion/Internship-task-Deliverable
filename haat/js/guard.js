import { renderHeader, renderUser, renderStats } from "./ui.js";
import { protectPage, getSession, clearSession } from "./auth.js";

const INACTIVITY_LIMIT = 15 * 60 * 1000;
let timer;
let lastCheck = 0;
let leaving = false;

// Hide the page and signal other tabs once, even if several events trigger logout.
function logout(expired = false) {
    if (leaving) return;
    leaving = true;
    clearInterval(timer);
    clearSession();
    document.body.hidden = true;
    localStorage.setItem("haat_logout", (expired ? "expired-" : "logout-") + crypto.randomUUID());
    location.replace(expired ? "login.html?expired=1" : "login.html");
}

// Require a signed-in user and end the session after 15 minutes of inactivity.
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

// Limit activity updates to once a second and check expiry before resetting the clock.
function updateActivity() {
    const now = Date.now();
    if (now - lastCheck < 1000) return;
    lastCheck = now;
    const session = checkSession();
    if (session) localStorage.setItem("haat_activity_" + session.id, now);
}

// Keep protected pages hidden until the session is valid and the header is ready.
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

    // Replace failed images with a local placeholder. Skip it if it also fails to load.
    document.addEventListener("error", function (event) {
        if (event.target.tagName === "IMG" && !event.target.src.endsWith("image-unavailable.svg")) {
            event.target.src = "assets/image-unavailable.svg";
        }
    }, true);
}

// Follow a logout from another tab and preserve the reason on the login page.
window.addEventListener("storage", function (event) {
    if (event.key === "haat_logout" && !getSession() && !leaving) {
        leaving = true;
        clearInterval(timer);
        document.body.hidden = true;
        const expired = (event.newValue || "").startsWith("expired-");
        location.replace(expired ? "login.html?expired=1" : "login.html");
    }
});

// Refresh counts after local edits or changes to this user's data in another tab.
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

// Hide the page before the browser caches it. Recheck the session before showing it again.
window.addEventListener("pagehide", function () {
    document.body.hidden = true;
});
window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    // A page restored from history may still have its old logout flag set.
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
