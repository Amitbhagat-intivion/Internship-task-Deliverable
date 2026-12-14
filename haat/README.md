# haat - HTML and CSS starter

Open the folder in VS Code and launch login.html using Live Server.

This is a UI starter only. There is no JavaScript or product data included.

- login.html and register.html: empty forms with hidden error elements.
- index.html: dashboard containers and category links.
- products.html: category filters, sort, product grid, and pagination container.
- product.html: gallery, detail, purchase and review containers.
- cart.html: cart item template, summary, coupon form, empty state and custom dialog.
- wishlist.html: wishlist grid and empty state.
- orders.html: order and order item templates.
- style.css: shared CSS.

The product, cart and order templates are intentionally not displayed until you render them with JS. Supply product images and data yourself. For form validation, remove `hidden` from an error element and add the `invalid` class when needed. Use `dialog.showModal()` / `dialog.close()` for the custom dialog.

The store header is repeated as temporary HTML so the pages can be viewed without JavaScript. The assignment requires generating it once with JS and reusing it; move the markup into your UI module and replace the repeated headers with a common container when implementing the project.

Login, session protection, storage, events, validation, product data/rendering and all business logic are intentionally left for your practice. The pages are not a working e-commerce application yet. No credentials are prefilled. The layouts are approximate versions of the sample screens, not pixel-perfect replicas.
