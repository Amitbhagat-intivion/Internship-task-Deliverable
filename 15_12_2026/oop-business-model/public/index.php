<?php

// declare(strict_types=1);

// require_once __DIR__ . '/../vendor/autoload.php';

// use App\Models\OrderItem;
// use App\Models\Product;

// // Create a Product using the constructor defined in Product.php.
// $product = new Product(
//     'Dell Laptop',
//     'Dell Inspiron Laptop',
//     55000.00,
//     10
// );

// // The OrderItem keeps a reference to the Product and a snapshot of its unit price.
// $orderItem = new OrderItem(
//     101,
//     $product,
//     2,
//     55000.00
// );

// echo 'Product: ' . $orderItem->getProduct()->getProductName() . PHP_EOL;
// echo 'Quantity: ' . $orderItem->getQuantity() . PHP_EOL;
// echo 'Unit Price: ' . $orderItem->getUnitPrice() . PHP_EOL;
// echo 'Subtotal: ' . $orderItem->calculateSubtotal() . PHP_EOL;

// $orderItem->updateQuantity(3);

// echo PHP_EOL . 'After Quantity Update:' . PHP_EOL;
// echo 'Quantity: ' . $orderItem->getQuantity() . PHP_EOL;
// echo 'Subtotal: ' . $orderItem->calculateSubtotal() . PHP_EOL;

// try {
//     $orderItem->updateQuantity(0);
// } catch (InvalidArgumentException $e) {
//     echo PHP_EOL . 'Exception: ' . $e->getMessage() . PHP_EOL;
// }

// echo 'Quantity after exception: ' . $orderItem->getQuantity() . PHP_EOL;

// // A later catalog price change must not rewrite the price on this OrderItem.
// $product->setProductPrice(60000.00);

// echo PHP_EOL . 'After Product Price Update:' . PHP_EOL;
// echo 'Product price: ' . $product->getProductPrice() . PHP_EOL;
// echo 'OrderItem unit price: ' . $orderItem->getUnitPrice() . PHP_EOL;
// echo 'OrderItem subtotal: ' . $orderItem->calculateSubtotal() . PHP_EOL;


require_once __DIR__ . '/../src/Database.php';

try {

    $db = Database::connect();

    echo "MySQL Connected Successfully!";

} catch (PDOException $e) {

    echo "Connection Error: " . $e->getMessage();

}
