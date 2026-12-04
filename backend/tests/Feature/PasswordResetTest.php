<?php

namespace Tests\Feature;

use App\Models\Rol;
use App\Models\User;
use Database\Seeders\RolSeeder;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolSeeder::class);
        $this->withHeader('Origin', 'http://127.0.0.1:5173');
    }

    public function test_request_response_does_not_disclose_whether_an_email_exists(): void
    {
        Notification::fake();
        $user = $this->createUser('existente@example.test');

        $existingResponse = $this->postJson('/api/password/forgot', [
            'correo' => 'EXISTENTE@example.test',
        ])->assertOk();
        $unknownResponse = $this->postJson('/api/password/forgot', [
            'correo' => 'desconocido@example.test',
        ])->assertOk();

        $this->assertSame(
            $existingResponse->json('message'),
            $unknownResponse->json('message'),
        );
        Notification::assertSentTo($user, ResetPassword::class);
        $this->assertSame(
            'existente@example.test',
            $user->routeNotificationFor('mail'),
        );

        $notification = null;
        Notification::assertSentTo(
            $user,
            ResetPassword::class,
            function (ResetPassword $sentNotification) use (&$notification): bool {
                $notification = $sentNotification;

                return true;
            },
        );

        $mail = $notification->toMail($user);
        $url = parse_url($mail->actionUrl);
        parse_str($url['query'], $query);
        $this->assertSame('Restablecer contraseña de Mini Súper', $mail->subject);
        $this->assertSame('/restablecer-contrasena', $url['path']);
        $this->assertSame(
            parse_url(config('app.frontend_url'), PHP_URL_HOST),
            $url['host'],
        );
        $this->assertSame('existente@example.test', $query['email']);
        $this->assertNotEmpty($query['token']);
        $this->assertSame(60, config('auth.passwords.users.expire'));
    }

    public function test_unavailable_smtp_server_returns_a_safe_error(): void
    {
        $user = $this->createUser('privado@example.test');
        config([
            'mail.default' => 'smtp',
            'mail.mailers.smtp.transport' => 'smtp',
            'mail.mailers.smtp.scheme' => 'smtp',
            'mail.mailers.smtp.url' => null,
            'mail.mailers.smtp.host' => '127.0.0.1',
            'mail.mailers.smtp.port' => 1,
            'mail.mailers.smtp.username' => null,
            'mail.mailers.smtp.password' => null,
            'mail.mailers.smtp.timeout' => 1,
        ]);
        Mail::purge('smtp');

        $response = $this->postJson('/api/password/forgot', [
            'correo' => $user->correo,
        ])->assertServiceUnavailable();

        $message = $response->json('message');
        $this->assertSame(
            'No se pudo enviar el correo de recuperación en este momento. Inténtalo nuevamente más tarde.',
            $message,
        );
        $this->assertStringNotContainsString($user->correo, $message);
    }

    public function test_valid_token_changes_the_hashed_password_and_can_only_be_used_once(): void
    {
        Notification::fake();
        $user = $this->createUser('cajera@example.test');

        $this->postJson('/api/password/forgot', [
            'correo' => $user->correo,
        ])->assertOk();

        $token = null;
        Notification::assertSentTo(
            $user,
            ResetPassword::class,
            function (ResetPassword $notification) use (&$token): bool {
                $token = $notification->token;

                return true;
            },
        );

        $credentials = [
            'correo' => $user->correo,
            'token' => $token,
            'password' => 'Nueva-Clave1!',
            'password_confirmation' => 'Nueva-Clave1!',
        ];

        $this->postJson('/api/password/reset', [
            ...$credentials,
            'password_confirmation' => 'otra-clave',
        ])->assertUnprocessable();
        $this->postJson('/api/password/reset', [
            ...$credentials,
            'password' => 'NuevaClave1',
            'password_confirmation' => 'NuevaClave1',
        ])->assertUnprocessable();

        $this->postJson('/api/password/reset', $credentials)
            ->assertOk()
            ->assertJsonPath('message', 'La contraseña se cambió correctamente.');

        $user->refresh();
        $this->assertTrue(Hash::check('Nueva-Clave1!', $user->password));
        $this->assertFalse(Hash::check('clave-anterior', $user->password));

        $this->postJson('/api/password/reset', $credentials)->assertUnprocessable();
    }

    public function test_expired_reset_token_is_rejected(): void
    {
        Notification::fake();
        $user = $this->createUser('expirado@example.test');

        $this->postJson('/api/password/forgot', [
            'correo' => $user->correo,
        ])->assertOk();

        $token = null;
        Notification::assertSentTo(
            $user,
            ResetPassword::class,
            function (ResetPassword $notification) use (&$token): bool {
                $token = $notification->token;

                return true;
            },
        );
        DB::table('password_reset_tokens')
            ->where('email', $user->correo)
            ->update(['created_at' => now()->subMinutes(61)]);

        $this->postJson('/api/password/reset', [
            'correo' => $user->correo,
            'token' => $token,
            'password' => 'Nueva-Clave1!',
            'password_confirmation' => 'Nueva-Clave1!',
        ])->assertUnprocessable();

        $this->assertTrue(Hash::check('clave-anterior', $user->fresh()->password));
    }

    private function createUser(string $correo): User
    {
        return User::query()->create([
            'nombre' => 'Usuario de prueba',
            'correo' => $correo,
            'password' => 'clave-anterior',
            'rol_id' => Rol::query()->where('nombre', 'Cajero')->value('id'),
            'estado' => true,
        ]);
    }
}
