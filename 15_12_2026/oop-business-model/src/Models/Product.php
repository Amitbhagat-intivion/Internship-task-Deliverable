<?php
namespace App\Models;
// class Product
// {
//     private $uniqueId;
//     private $ProductName;
//     private $ProductDescription;
//     private $ProductPrice;
//     private $quantity;
    

//     public function __construct($productName, $productDescription, $productPrice, $quantity)
//     {
//         $this->ProductName = $productName;
//         $this->ProductDescription = $productDescription;
//         $this->ProductPrice = $productPrice;
//         $this->quantity = $quantity;
//         $this->generateUniqueId();
//     }

//     private function generateUniqueId()
//     {
//         $this->uniqueId = uniqid();
//     }

//     public function getUniqueId()
//     {
//         return $this->uniqueId;
//     }
// }



class Product
{
    private readonly string $uniqueId;

    public function __construct(
        private string $productName,
        private string $productDescription,
        private float $productPrice,
        private int $quantity,
    ) {
        $this->generateUniqueId();
    }

    private function generateUniqueId(): void
    {
        $this->uniqueId = uniqid();
    }

    public function getUniqueId(): string
    {
        return $this->uniqueId;
    }

    public function getProductName(): string
    {
        return $this->productName;
    }
    public function getProductDescription(): string
    {
        return $this->productDescription;
    }
    public function getProductPrice(): float
    {
        return $this->productPrice;
    }
    public function getQuantity(): int
    {
        return $this->quantity;
    }

    public function isAvailable(): bool
    {
        return $this->quantity > 0;
    }

    public function setProductName(string $productName): void
    {
        if (empty($productName) || strlen($productName) < 3) {
            throw new \InvalidArgumentException("Product name cannot be empty and must be at least 3 characters long.");
        }
        $this->productName = $productName;
    }   

    public function setProductDescription(string $productDescription): void
    {
        if (empty($productDescription) || strlen($productDescription) < 10) {
            throw new \InvalidArgumentException("Product description cannot be empty and must be at least 10 characters long.");
        }
        $this->productDescription = $productDescription;
    }   

    public function setProductPrice(float $productPrice): void
    {
        if ($productPrice <= 0) {
            throw new \InvalidArgumentException("Product price must be greater than zero.");
        }
        $this->productPrice = $productPrice;
    }   

    public function setQuantity(int $quantity): void
    {
        if ($quantity < 0) {
            throw new \InvalidArgumentException("Quantity cannot be negative.");
        }
        $this->quantity = $quantity;
    }   

    public function displayProductInfo(): void
    {
        echo "Product ID: " . $this->getUniqueId() . PHP_EOL;
        echo "Name: " . $this->getProductName() . PHP_EOL;
        echo "Description: " . $this->getProductDescription() . PHP_EOL;
        echo "Price: $" . $this->getProductPrice() . PHP_EOL;
        echo "Quantity: " . $this->getQuantity() . PHP_EOL;
    }
}
