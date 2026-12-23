<?php

declare(strict_types=1);

namespace App\Exceptions;

use App\Enums\OrderStatus;
use DomainException;

class InvalidOrderTransitionException extends DomainException
{
    public function __construct(OrderStatus $from, OrderStatus $to)
    {
        parent::__construct(
            sprintf(
                'Invalid order status transition from "%s" to "%s".',
                $from->value,
                $to->value
            )
        );
    }
}
