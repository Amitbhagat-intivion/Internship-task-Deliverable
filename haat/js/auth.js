
export async function hashPassword(pass) {

    const encoder = new TextEncoder();

    const data = encoder.encode(pass);

    const hashBuffer = await crypto.subtle.digest("SHA-256", data);

    const hashArray = Array.from(new Uint8Array(hashBuffer));

    const hashHex = hashArray.map(function (byte) {

        return byte.toString(16).padStart(2, "0");

    }).join("");

    return hashHex;

}


// Create login session

export function setSession(user) {

    const session = {
        id: user.id,
        name: user.name,
        email: user.email,
        logoutVersion: localStorage.getItem("haat_logout")
    };

    localStorage.setItem(
        "haat_activity_" + user.id,
        Date.now()
    );

    sessionStorage.setItem(
        "haat_session",
        JSON.stringify(session)
    );

}


// Get current session

export function getSession() {

    try {

        const session = JSON.parse(
            sessionStorage.getItem("haat_session")
        );

        if (session && typeof session.id === "string" &&
            session.id && typeof session.name === "string" &&
            typeof session.email === "string" &&
            session.logoutVersion === localStorage.getItem("haat_logout")) {

            return session;

        }

    } catch (error) {

        console.log("Invalid session", error);

    }

    clearSession();

    return null;

}

// Remove current session

export function clearSession() {

    sessionStorage.removeItem("haat_session");

}


// Protect pages

export function protectPage() {

    const session = getSession();

    if (!session) {

        const page = window.location.pathname.split("/").pop();

        const requestedPage = page + window.location.search +
                              window.location.hash;

        const loginPage = "login.html?next=" +
                          encodeURIComponent(requestedPage);

        window.location.replace(loginPage);

        return null;

    }

    return session;

}


// Get safe redirect page after login

export function getRedirectPage() {

    const params = new URLSearchParams(window.location.search);

    const nextPage = params.get("next");

    const allowedPages = [
        "index.html",
        "products.html",
        "product.html",
        "cart.html",
        "wishlist.html",
        "orders.html"
    ];

    if (!nextPage) {

        return "index.html";

    }

    const page = nextPage.split(/[?#]/)[0];

    if (allowedPages.includes(page)) {

        return nextPage;

    }

    return "index.html";

}


// Prevent logged-in users from opening auth pages

export function redirectIfLoggedIn() {

    const session = getSession();

    if (session) {

        window.location.replace("index.html");

    }

}
