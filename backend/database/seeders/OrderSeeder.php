<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Order;
use App\Models\User;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::first();
        if (! $user) {
            $this->command->info('No users found, skipping Order seeder.');
            return;
        }

        Order::factory()->count(5)->create([
            'user_id' => $user->id
        ]);
    }
}
