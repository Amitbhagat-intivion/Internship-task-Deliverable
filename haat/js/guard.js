import { renderHeader } from "./ui.js";
import {
    protectPage,
    getSession,
    clearSession
} from "./auth.js";




const INACTIVITY_LIMIT = 15 * 60 * 1000;

let timer;
let lastCheck = 0;


// Logout

function logout(expired = false) {

    clearInterval(timer);

    clearSession();

    document.body.hidden = true;

    localStorage.setItem(
        "haat_logout",
        crypto.randomUUID()
    );

    if (expired) {

        window.location.replace("login.html?expired=1");

    } else {

        window.location.replace("login.html");

    }

}


// Check session and inactivity

function checkSession() {

    const session = protectPage();

    if (!session) {

        document.body.hidden = true;
        clearInterval(timer);

        return null;

    }

    const lastActivity = Number(
        localStorage.getItem("haat_activity_" + session.id)
    );

    if (Date.now() - lastActivity >= INACTIVITY_LIMIT) {

        logout(true);

        return null;

    }

    return session;

}


// Update activity time

function updateActivity() {

    const now = Date.now();

    if (now - lastCheck < 1000) {
        return;
    }

    lastCheck = now;

    const session = checkSession();

    if (session) {

        localStorage.setItem(
            "haat_activity_" + session.id,
            now
        );

    }

}


// Initialize protected page

const user = checkSession();

if (user) {
    
    renderHeader();

    document.body.hidden = false;

    const logoutButton = document.getElementById("logout");

    if (logoutButton) {

        logoutButton.addEventListener("click", function (e) {

            e.preventDefault();

            logout();

        });

    }

    document.addEventListener("click", updateActivity);

    document.addEventListener("mousemove", updateActivity);

    document.addEventListener("keydown", updateActivity);

    document.addEventListener("scroll", updateActivity);

    timer = setInterval(checkSession, 1000);

}


// Cross-tab logout

window.addEventListener("storage", function (event) {

    if (event.key === "haat_logout" && !getSession()) {

        clearInterval(timer);

        document.body.hidden = true;

        window.location.replace("login.html");

    }

});


// Hide page before leaving

window.addEventListener("pagehide", function () {

    document.body.hidden = true;

});


// Browser Back button handling

window.addEventListener("pageshow", function () {

    const session = checkSession();

    document.body.hidden = !session;

});
