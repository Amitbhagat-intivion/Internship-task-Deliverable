import { products } from "./products.js";
import { createProductCard, bindProductGrid } from "./ui.js";

const categoryContainer = document.getElementById("categories");
const topContainer = document.getElementById("top-products");
const heroImages = document.getElementById("hero-images");

// Keep one link per category in the order it first appears in the catalogue.
const categories = [...new Set(products.map(function (product) {
    return product.category;
}))];

// Use the first product's image for each link to the filtered product list.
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

// Rank a copy so the original catalogue keeps its featured order.
const topProducts = [...products].sort(function (a, b) {
    return b.rating - a.rating;
}).slice(0, 4);

// Build the four top-rated cards with the same controls as the product list.
topContainer.innerHTML = "";

topProducts.forEach(function (product) {
    const card = createProductCard(product);

    topContainer.appendChild(card);
});

// Reuse the top three product images in the welcome banner.
heroImages.innerHTML = "";

topProducts.slice(0, 3).forEach(function (product) {
    const image = document.createElement("img");

    image.src = product.image;
    image.alt = product.name;

    heroImages.appendChild(image);
});

bindProductGrid(topContainer);
