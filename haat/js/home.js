import { products } from "./products.js";
import { createProductCard, bindProductGrid } from "./ui.js";

const categoryContainer = document.getElementById("categories");
const topContainer = document.getElementById("top-products");
const heroImages = document.getElementById("hero-images");

// Get unique categories

const categories = [...new Set(products.map(function (product) {
    return product.category;
}))];

// Display categories

categoryContainer.innerHTML = "";

categories.forEach(function (category) {
    const product = products.find(function (product) {
        return product.category === category;
    });

    const link = document.createElement("a");

    link.href = "products.html?category=" +
        encodeURIComponent(category);

    const image = document.createElement("img");

    image.src = product.image;
    image.alt = "";

    link.appendChild(image);

    link.append(category.replaceAll("-", " "));

    categoryContainer.appendChild(link);
});

// Get top rated products

const topProducts = [...products].sort(function (a, b) {
    return b.rating - a.rating;
}).slice(0, 4);

// Display featured products

topContainer.innerHTML = "";

topProducts.forEach(function (product) {
    const card = createProductCard(product);

    topContainer.appendChild(card);
});

// Display hero images

heroImages.innerHTML = "";

topProducts.slice(0, 3).forEach(function (product) {
    const image = document.createElement("img");

    image.src = product.image;
    image.alt = product.name;

    heroImages.appendChild(image);
});

bindProductGrid(topContainer);
