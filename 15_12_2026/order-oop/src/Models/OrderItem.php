<?php

declare(strict_types=1);

namespace App\Models;

use InvalidArgumentException;

final readonly class OrderItem
{
    public function __construct(
        public Product $product,
        public int $quantity,
    ) {
        if ($quantity <= 0) {
            throw new InvalidArgumentException('Order item quantity must be at least 1.');
        }
    }

    public function getSubtotal(): float
    {
        return $this->product->price * $this->quantity;
    }

    public function toArray(): array
    {
        return [
            'product_id' => $this->product->id,
            'product_name' => $this->product->name,
            'unit_price' => $this->product->price,
            'quantity' => $this->quantity,
            'subtotal' => $this->getSubtotal(),
        ];
    }
}
