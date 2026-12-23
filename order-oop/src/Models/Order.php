<?php

declare(strict_types=1);

namespace App\Models;

use App\Contracts\Payable;
use App\Enums\OrderStatus;
use App\Exceptions\InvalidOrderTransitionException;
use LogicException;

final class Order extends BaseEntity implements Payable
{
    /** @var list<OrderItem> */
    private array $items = [];

    private OrderStatus $status = OrderStatus::Pending;

    public function __construct(
        int $id,
        public readonly string $orderNumber,
    ) {
        parent::__construct($id);
    }

    public function addItem(Product $product, int $quantity): void
    {
        if ($this->status !== OrderStatus::Pending) {
            throw new LogicException('Items can only be added while the order is pending.');
        }

        $this->items[] = new OrderItem($product, $quantity);
        $this->touch();
    }

    /**
     * @return list<OrderItem>
     */
    public function getItems(): array
    {
        return $this->items;
    }

    public function getStatus(): OrderStatus
    {
        return $this->status;
    }

    public function transitionTo(OrderStatus $newStatus): void
    {
        if (!$this->status->canTransitionTo($newStatus)) {
            throw new InvalidOrderTransitionException($this->status, $newStatus);
        }

        $this->status = $newStatus;
        $this->touch();
    }

    public function getTotalAmount(): float
    {
        $total = 0.0;
        foreach ($this->items as $item) {
            $total += $item->getSubtotal();
        }

        return round($total, 2);
    }

    public function isPaid(): bool
    {
        return in_array(
            $this->status,
            [OrderStatus::Paid, OrderStatus::Shipped, OrderStatus::Delivered],
            true
        );
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'order_number' => $this->orderNumber,
            'status' => $this->status->value,
            'is_paid' => $this->isPaid(),
            'total_amount' => $this->getTotalAmount(),
            'items' => array_map(
                static fn (OrderItem $item): array => $item->toArray(),
                $this->items
            ),
            'created_at' => $this->getCreatedAt()->format(DATE_ATOM),
            'updated_at' => $this->getUpdatedAt()->format(DATE_ATOM),
        ];
    }
}
