<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Product;

class ProductService
{
    public function checkProduct(Product $product): bool
    {
        return $product->isAvailable();
    }
}