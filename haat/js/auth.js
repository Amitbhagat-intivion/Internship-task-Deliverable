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
        email: user.email
    };

    sessionStorage.setItem("haat_session", JSON.stringify(session));

}


// Get current session

export function getSession() {

    try {
        const session = JSON.parse(sessionStorage.getItem("haat_session"));

        if (session && typeof session.id === "string" && session.id &&
            typeof session.name === "string" && typeof session.email === "string") {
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

        window.location.replace("login.html");

        return null;

    }

    return session;

}


// Prevent logged-in users from opening auth pages

export function redirectIfLoggedIn() {

    const session = getSession();

    if (session) {

        window.location.replace("index.html");

    }

}
