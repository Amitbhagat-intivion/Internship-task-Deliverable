// This demo checks credentials in the browser. A real store needs server-side authentication.
// Registration and login use the same hexadecimal SHA-256 digest for comparison.
export async function hashPassword(pass) {
    const data = new TextEncoder().encode(pass);
    const buffer = await crypto.subtle.digest("SHA-256", data);
    const bytes = Array.from(new Uint8Array(buffer));
    return bytes.map(byte => byte.toString(16).padStart(2, "0")).join("");
}

// Keep the session in this tab and share the user's last activity time across tabs.
export function setSession(user) {
    const session = {
        id: user.id,
        name: user.name,
        email: user.email,
        logoutVersion: localStorage.getItem("haat_logout")
    };
    localStorage.setItem("haat_activity_" + user.id, Date.now());
    sessionStorage.setItem("haat_session", JSON.stringify(session));
}

// A changed logout marker invalidates sessions created before another tab signed out.
export function getSession() {
    try {
        const session = JSON.parse(sessionStorage.getItem("haat_session"));
        if (session && typeof session.id === "string" && session.id &&
            typeof session.name === "string" && typeof session.email === "string" &&
            session.logoutVersion === localStorage.getItem("haat_logout")) {
            return session;
        }
    } catch (error) {
        // Ignore a broken session and ask the user to sign in again.
    }
    clearSession();
    return null;
}

export function clearSession() {
    sessionStorage.removeItem("haat_session");
}

// Send visitors to login with the requested page, including its filters and fragment.
export function protectPage() {
    const session = getSession();
    if (!session) {
        const page = location.pathname.split("/").pop() || "index.html";
        const requestedPage = page + location.search + location.hash;
        location.replace("login.html?redirect=" + encodeURIComponent(requestedPage));
        return null;
    }
    return session;
}

// Check the page name against the store's allowed pages, then keep its query and fragment.
export function getRedirectPage() {
    const params = new URLSearchParams(location.search);
    const nextPage = params.get("redirect") || params.get("next");
    const allowedPages = ["index.html", "products.html", "product.html", "cart.html", "wishlist.html", "orders.html"];
    if (nextPage && allowedPages.includes(nextPage.split(/[?#]/)[0])) {
        return nextPage;
    }
    return "index.html";
}

// Skip the login and registration forms when this tab already has a session.
export function redirectIfLoggedIn() {
    if (getSession()) location.replace("index.html");
}
