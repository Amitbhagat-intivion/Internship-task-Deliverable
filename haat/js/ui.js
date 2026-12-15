
export function renderHeader() {

    const header = document.getElementById("store-header");

    header.innerHTML = `
        <div class="header-row">

            <a class="logo" href="index.html">
                haat<span>.</span>
            </a>

            <form class="search" action="products.html" method="get">

                <input type="search" name="q"
                    placeholder="Search products by name..."
                    aria-label="Search products">

                <button class="btn" type="submit">
                    Search
                </button>

            </form>

            <div class="user-info">
                Hello, <span id="user-name">User</span>
                <br>
                <small id="user-email"></small>
            </div>

            <button type="button" class="outline" id="logout">
                Log out
            </button>

            <a href="cart.html" class="cart-link">
                Cart (<span id="cart-count">0</span>)
            </a>

        </div>

        <nav>
            <a href="index.html">Home</a>
            <a href="products.html">Products</a>
            <a href="wishlist.html">Wishlist</a>
            <a href="orders.html">My orders</a>
            <a href="cart.html">Cart</a>
        </nav>
    `;

    let currentPage = window.location.pathname.split("/").pop();

    if (currentPage === "") {
        currentPage = "index.html";
    }

    if (currentPage === "product.html") {
        currentPage = "products.html";
    }

    const links = header.querySelectorAll("nav a");

    links.forEach(function (link) {

        if (link.getAttribute("href") === currentPage) {

            link.classList.add("active");

            link.setAttribute("aria-current", "page");

        }

    });

}
