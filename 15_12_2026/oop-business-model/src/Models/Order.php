<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\OrderStatus;

class Order
{
    private readonly int $id;
    private readonly User $user;
    private OrderStatus $status;
    private array $items = [];
}
