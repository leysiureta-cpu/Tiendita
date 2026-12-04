<?php

namespace Tests\Unit;

use App\Http\Controllers\PasswordResetController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Symfony\Component\Mailer\Exception\TransportException;
use Tests\TestCase;

class PasswordResetDeliveryTest extends TestCase
{
    public function test_smtp_failure_returns_a_safe_error_and_logs_no_private_data(): void
    {
        Password::shouldReceive('sendResetLink')
            ->once()
            ->with(['correo' => 'privado@example.test'])
            ->andThrow(new TransportException(
                'Failed to deliver token PRIVATE_TOKEN to privado@example.test',
            ));

        Log::shouldReceive('warning')
            ->once()
            ->with('Password reset email delivery failed.', [
                'exception' => TransportException::class,
            ]);

        $response = app(PasswordResetController::class)->sendLink(
            Request::create('/api/password/forgot', 'POST', [
                'correo' => 'PRIVADO@example.test',
            ]),
        );

        $this->assertSame(503, $response->getStatusCode());
        $this->assertSame(
            'No se pudo enviar el correo de recuperación en este momento. Inténtalo nuevamente más tarde.',
            $response->getData(true)['message'],
        );
    }
}
