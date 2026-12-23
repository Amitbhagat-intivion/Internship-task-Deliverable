<?php

declare(strict_types=1);

namespace App\Models;

use InvalidArgumentException;

final class Product extends BaseEntity
{
    public function __construct(
        int $id,
        public readonly string $sku,
        public readonly string $name,
        public readonly float $price,
    ) {
        if ($price < 0) {
            throw new InvalidArgumentException('Product price cannot be negative.');
        }

        parent::__construct($id);
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'sku' => $this->sku,
            'name' => $this->name,
            'price' => $this->price,
            'created_at' => $this->getCreatedAt()->format(DATE_ATOM),
            'updated_at' => $this->getUpdatedAt()->format(DATE_ATOM),
        ];
    }
}
