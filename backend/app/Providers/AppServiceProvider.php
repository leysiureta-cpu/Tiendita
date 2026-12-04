<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $resetUrl = static function (User $user, string $token): string {
            $baseUrl = rtrim((string) config('app.frontend_url'), '/');
            $query = http_build_query([
                'token' => $token,
                'email' => $user->getEmailForPasswordReset(),
            ], '', '&', PHP_QUERY_RFC3986);

            return "{$baseUrl}/restablecer-contrasena?{$query}";
        };

        ResetPassword::createUrlUsing($resetUrl);
        ResetPassword::toMailUsing(static function (User $user, string $token) use ($resetUrl): MailMessage {
            $expiresIn = config('auth.passwords.'.config('auth.defaults.passwords').'.expire');

            return (new MailMessage)
                ->subject('Restablecer contraseña de Mini Súper')
                ->greeting("Hola {$user->nombre},")
                ->line('Recibimos una solicitud para restablecer la contraseña de tu cuenta.')
                ->action('Cambiar contraseña', $resetUrl($user, $token))
                ->line("Este enlace vence en {$expiresIn} minutos.")
                ->line('Si no solicitaste el cambio, puedes ignorar este mensaje.');
        });
    }
}
