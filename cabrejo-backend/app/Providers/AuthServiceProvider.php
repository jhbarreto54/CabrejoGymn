<?php

namespace App\Providers;

use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        //
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        $this->registerPolicies();

        // Usar los valores de rol en minúsculas para que coincidan con las validaciones
        Gate::define('admin-only', function ($user) {
            return $user->rol === 'admin';
        });

        Gate::define('entrenador-only', function ($user) {
            return $user->rol === 'entrenador';
        });

        Gate::define('socio-only', function ($user) {
            return $user->rol === 'socio';
        });

        Gate::define('admin-or-entrenador', function ($user) {
            return $user->rol === 'admin' || $user->rol === 'entrenador';
        });
    }
}