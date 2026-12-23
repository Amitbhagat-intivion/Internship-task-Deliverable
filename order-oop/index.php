<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use App\Enums\OrderStatus;
use App\Exceptions\InvalidOrderTransitionException;
use App\Models\Order;
use App\Models\Product;

$keyboard = new Product(1, 'SKU-KB-01', 'Mechanical Keyboard', 3499.00);
$mouse = new Product(2, 'SKU-MS-02', 'Wireless Mouse', 1299.50);

$order = new Order(101, 'ORD-2026-0001');
$order->addItem($keyboard, 1);
$order->addItem($mouse, 2);

echo "Order Total: ₹" . number_format($order->getTotalAmount(), 2) . PHP_EOL;
echo "Initial Status: {$order->getStatus()->value}" . PHP_EOL;

// Valid transitions: Pending -> Paid -> Shipped
$order->transitionTo(OrderStatus::Paid);
echo "After Payment: {$order->getStatus()->value} (Paid: " . ($order->isPaid() ? 'Yes' : 'No') . ")" . PHP_EOL;

$order->transitionTo(OrderStatus::Shipped);
echo "After Shipping: {$order->getStatus()->value}" . PHP_EOL;

// Invalid transition: Shipped -> Cancelled (should throw exception)
try {
    $order->transitionTo(OrderStatus::Cancelled);
} catch (InvalidOrderTransitionException $e) {
    echo "Caught Expected Exception: {$e->getMessage()}" . PHP_EOL;
}

print_r($order->toArray());
