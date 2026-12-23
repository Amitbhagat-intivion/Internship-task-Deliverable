<?php

declare(strict_types=1);

namespace App\Models;

use App\Traits\HasTimestamps;

abstract class BaseEntity
{
    use HasTimestamps;

    public function __construct(
        public readonly int $id,
    ) {
        $this->initializeTimestamps();
    }

    abstract public function toArray(): array;
}
