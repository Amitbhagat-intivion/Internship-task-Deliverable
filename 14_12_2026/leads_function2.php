<?php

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




function groupByIndustry(array $accounts): array
{
    $grouped = [];

    foreach ($accounts as $account) {
        $industry = $account['industry'];
        $grouped[$industry][] = $account;
    }

    return $grouped;
}

// $result = groupByIndustry($accounts);
// print_r($result);

function secondHighest(array $accounts, int $limit){
    usort($accounts,function (array $a, array $b) : int {
        return $b['revenue'] <=> $a['revenue'];
    });

    return array_slice($accounts, 0, $limit);
}

// $result2 = secondHighest($accounts,2);
// print_r($result2);

function getByOwner(array $accounts, ?string $owner): array{
    $filtered = array_filter($accounts,function (array $account) use ($owner):bool {
        if($owner == null){
            return $account['owner'] === null;
        }
        if($account['owner'] === null){
            return false;
        }

        return strtolower($account['owner']) === strtolower($owner);
    });
    return array_values($filtered);
}



function totalRevenue(array $accounts): int {
    $total = array_reduce($accounts, function (?int $carry, mixed $item): int {
        return $carry + ($item['revenue']??0);
    }, 0);

    return $total;
}

function revenueByIndustry(array $accounts): array {
    return array_reduce($accounts, function (array $carry, array $account): array {
        $industry = $account['industry'] ?? 'Unknown';
        $carry[$industry] = ($carry[$industry] ?? 0.0) + ($account['revenue'] ?? 0.0);
        return $carry;
    }, []);
}