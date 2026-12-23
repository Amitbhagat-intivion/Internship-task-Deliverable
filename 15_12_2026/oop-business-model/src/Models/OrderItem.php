<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Product;

class OrderItem
{
   public function __construct(
    private readonly int $id,
    private Product $product,
    private int $quantity,
    private readonly float $unitPrice
) {

}
    
    public function getId(): int
    {
        return $this->id;
    }

    public function getProduct(): Product
    {
        return $this->product;
    }

    public function getQuantity(): int
    {
        return $this->quantity;
    }

    public function getUnitPrice(): float
    {
        return $this->unitPrice;
    }

    public function calculateSubtotal(): float{
        
        return $this->quantity * $this->unitPrice;
    }

    public function updateQuantity(int $quantity): void
    {
        if ($quantity <= 0) {
            throw new \InvalidArgumentException("Quantity must be greater than zero.");
        }
        $this->quantity = $quantity;
    }
}
