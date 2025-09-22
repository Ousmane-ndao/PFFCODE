AJOUTS BACKEND (par assistant) - 21 Sep 2025
-------------------------------------------
Fichiers ajoutés:
- app/Models/Order.php
- app/Http/Controllers/Api/OrderController.php
- app/Http/Requests/StoreOrderRequest.php
- app/Http/Resources/OrderResource.php
- app/Policies/OrderPolicy.php
- database/migrations/2025_09_21_000000_create_orders_table.php
- database/factories/OrderFactory.php
- database/seeders/OrderSeeder.php
- routes/api.php (snippet appended if file existed)

IMPORTANT — steps to complete integration:
1. Run composer install / ensure Laravel dependencies are present.
2. Register OrderPolicy in AuthServiceProvider (app/Providers/AuthServiceProvider.php):
   protected $policies = [ Order::class => OrderPolicy::class ];
3. Run migrations:
   php artisan migrate
4. (Optional) Run seeders:
   php artisan db:seed --class=OrderSeeder
5. Ensure auth (sanctum/passport) is configured if using 'auth:sanctum' middleware.
6. If you use role-based checks (hasRole), install spatie/laravel-permission and configure roles.

These files are scaffolding — they should work on a standard Laravel 9/10 application, but you must run migrations and configure auth.
