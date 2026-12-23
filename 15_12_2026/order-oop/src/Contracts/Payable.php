<?php

declare(strict_types=1);

namespace App\Contracts;

interface Payable
{
    public function getTotalAmount(): float;

    public function isPaid(): bool;
}
