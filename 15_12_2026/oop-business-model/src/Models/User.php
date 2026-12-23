<?php
namespace App\Models;

class User
{
    public function __construct(
        private readonly int $id,
        private string $name,
        private string $email,
        private string $phone
    ) {
    }

    public function getId(): int
    {
        return $this->id;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getEmail(): string
    {
        return $this->email;
    }

    public function getPhone(): string
    {
        return $this->phone;
    }

    public function setName(string $name): void
    {
        if (empty($name) || strlen($name) < 3 ) {
            throw new \InvalidArgumentException("Name cannot be empty.");
        }
        $this->name = $name;
    }

    public function setEmail(string $email): void
    {
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new \InvalidArgumentException("Invalid email format.");
        }
        $this->email = $email;
    }

    public function setPhone(string $phone): void
    {
        if (!preg_match('/^\+?[0-9]{10,15}$/', $phone)) {
            throw new \InvalidArgumentException("Invalid phone number format.");
        }
        $this->phone = $phone;
    }

    public function displayUserInfo(): void
    {
        echo "User ID: " . $this->getId() . PHP_EOL;
        echo "Name: " . $this->getName() . PHP_EOL;
        echo "Email: " . $this->getEmail() . PHP_EOL;
        echo "Phone: " . $this->getPhone() . PHP_EOL;
    }
}
