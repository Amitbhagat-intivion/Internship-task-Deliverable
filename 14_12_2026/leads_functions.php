<?php

declare(strict_types=1);

$accounts = [
    [
        'id'           => 1,
        'company'      => '  Intivion Technologies Pvt. Ltd.  ',
        'industry'     => 'Tech',
        'revenue'      => 250000.75,
        'owner'        => 'Aarav',
        'email'        => 'contact@acmecorp.in',
        'created_at'   => '2023-02-15',
        'renewal_date' => '2027-02-15',
    ],
    [
        'id'           => 2,
        'company'      => 'blueWAVE   finTech Solutions',
        'industry'     => 'Finance',
        'revenue'      => 480500.00,
        'owner'        => 'Priya',
        'email'        => 'sales@bluewave.io',
        'created_at'   => '2021-08-10',
        'renewal_date' => '2026-12-30',
    ],
    [
        'id'           => 3,
        'company'      => 'GreenEarth Retail & Co.',
        'industry'     => 'Retail',
        'revenue'      => 120000.50,
        'owner'        => null, 
        'email'        => 'info@greenearth.com',
        'created_at'   => '2024-11-01',
        'renewal_date' => '2026-11-01', 
    ],
    [
        'id'           => 4,
        'company'      => 'NovaCloud Systems',
        'industry'     => 'Tech',
        'revenue'      => 610000.00,
        'owner'        => 'Aarav', 
        'email'        => 'hello@novacloud.dev',
        'created_at'   => '2022-05-20',
        'renewal_date' => '2027-05-20',
    ],
    [
        'id'           => 5,
        'company'      => 'Summit Capital Advisors',
        'industry'     => 'Finance',
        'revenue'      => 340250.25,
        'owner'        => 'Rohan',
        'email'        => 'team@summitcapital.in',
        'created_at'   => '2025-01-12',
        'renewal_date' => null, 
    ],
    [
        'id'           => 6,
        'company'      => 'UrbanStyle Mart',
        'industry'     => 'Retail',
        'revenue'      => 95000.00,
        'owner'        => 'Meera',
        'email'        => 'support@urbanstyle.in',
        'created_at'   => '2023-09-05',
        'renewal_date' => '2027-09-05',
    ],
    [
        'id'           => 7,
        'company'      => 'Apex Health Diagnostics',
        'industry'     => 'Healthcare',
        'revenue'      => 530000.00,
        'owner'        => 'Priya',
        'email'        => 'admin@apexhealth.org',
        'created_at'   => '2020-04-18',
        'renewal_date' => '2027-04-18',
    ],
    [
        'id'           => 8,
        'company'      => 'Quantum AI Labs',
        'industry'     => 'Tech',
        'revenue'      => 790000.00,
        'owner'        => 'Vikram',
        'email'        => 'founders@quantumai.io',
        'created_at'   => '2024-07-22',
        'renewal_date' => '2027-01-22',
    ],
];



// 1. Slug from company name
function makeSlug(string $company): string
{
    $slug = strtolower(trim($company));
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
    return trim($slug, '-');
}

//2

 function toTitleCase(string $text): string{
   $parts = explode(' ', trim($text));
   $parts = array_filter($parts, fn(string $part):bool => $part !== '' );
   array_map(fn(string $part):string => ucfirst(strtolower($part)),$parts);
   return implode(' ', $parts);
}

//3

function truncateText(string $text, int $maxlength = 20, string $suffix = '...'): string
{
    if (!is_string($text)) {
        return '';
    }

    if(strlen($text) <= $maxlength){
        return $text;
    }

    return substr($text,0,$maxlength) . $suffix;

}

//4

function getEmailDomain(?string $email): ?string
{
    if ($email === null || !str_contains($email, '@')) {
        return null;
    }

    return substr(strrchr($email, '@'), 1) ?: null;
}


//5

function getInitials(string $company, int $maxLetters = 2): string
{
    $initials = '';

    foreach (explode(' ', trim($company)) as $word) {
        if ($word !== '' && ctype_alnum($word[0])) {
            $initials .= strtoupper($word[0]);
        }
    }

    return substr($initials, 0, $maxLetters);
}

echo "=== 1. makeSlug ===" . PHP_EOL;
echo makeSlug($accounts[0]['company']) . PHP_EOL;
echo makeSlug($accounts[2]['company']) . PHP_EOL;

echo PHP_EOL . "=== 2. toTitleCase ===" . PHP_EOL;
echo toTitleCase($accounts[1]['company']) . PHP_EOL;
echo toTitleCase($accounts[0]['company']) . PHP_EOL;

echo PHP_EOL . "=== 3. truncateText ===" . PHP_EOL;
echo truncateText($accounts[0]['company']) . PHP_EOL;
echo truncateText(text: $accounts[1]['company'], maxlength: 12) . PHP_EOL;
echo truncateText($accounts[7]['company'], 20) . PHP_EOL;

echo PHP_EOL . "=== 4. getEmailDomain ===" . PHP_EOL;
echo (getEmailDomain($accounts[0]['email']) ?? 'N/A') . PHP_EOL;
echo (getEmailDomain(null) ?? 'N/A') . PHP_EOL;
echo (getEmailDomain('invalid-email') ?? 'N/A') . PHP_EOL;

echo PHP_EOL . "=== 5. getInitials ===" . PHP_EOL;
echo getInitials($accounts[3]['company']) . PHP_EOL;
echo getInitials($accounts[0]['company'], 3) . PHP_EOL;
echo getInitials($accounts[2]['company'], 3) . PHP_EOL;
echo "=== 1. makeSlug ===" . PHP_EOL;
echo makeSlug($accounts[0]['company']) . PHP_EOL;
echo makeSlug($accounts[2]['company']) . PHP_EOL;

echo PHP_EOL . "=== 2. toTitleCase ===" . PHP_EOL;
echo toTitleCase($accounts[1]['company']) . PHP_EOL;
echo toTitleCase($accounts[0]['company']) . PHP_EOL;

echo PHP_EOL . "=== 3. truncateText ===" . PHP_EOL;
echo truncateText($accounts[0]['company']) . PHP_EOL;
echo truncateText(text: $accounts[1]['company'], maxlength: 12) . PHP_EOL;
echo truncateText($accounts[7]['company'], 20) . PHP_EOL;

echo PHP_EOL . "=== 4. getEmailDomain ===" . PHP_EOL;
echo (getEmailDomain($accounts[0]['email']) ?? 'N/A') . PHP_EOL;
echo (getEmailDomain(null) ?? 'N/A') . PHP_EOL;
echo (getEmailDomain('invalid-email') ?? 'N/A') . PHP_EOL;

echo PHP_EOL . "=== 5. getInitials ===" . PHP_EOL;
echo getInitials($accounts[3]['company']) . PHP_EOL;
echo getInitials($accounts[0]['company'], 3) . PHP_EOL;
echo getInitials($accounts[2]['company'], 3) . PHP_EOL;