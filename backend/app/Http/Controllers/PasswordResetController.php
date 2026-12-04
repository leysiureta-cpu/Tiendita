<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class PasswordResetController extends Controller
{
    public function sendLink(Request $request): JsonResponse
    {
        $correo = $request->input('correo');
        if (is_string($correo)) {
            $request->merge(['correo' => mb_strtolower(trim($correo))]);
        }

        $validated = $request->validate([
            'correo' => ['required', 'string', 'email', 'max:255'],
        ]);

        try {
            Password::sendResetLink(['correo' => $validated['correo']]);
        } catch (TransportExceptionInterface $exception) {
            Log::warning('Password reset email delivery failed.', [
                'exception' => $exception::class,
            ]);

            return response()->json([
                'message' => 'No se pudo enviar el correo de recuperación en este momento. Inténtalo nuevamente más tarde.',
            ], 503);
        }

        return response()->json([
            'message' => 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.',
        ]);
    }

    public function reset(Request $request): JsonResponse
    {
        $correo = $request->input('correo');
        if (is_string($correo)) {
            $request->merge(['correo' => mb_strtolower(trim($correo))]);
        }

        $validated = $request->validate([
            'correo' => ['required', 'string', 'email', 'max:255'],
            'token' => ['required', 'string'],
            'password' => [
                'required',
                'string',
                'confirmed',
                PasswordRule::min(8)->mixedCase()->numbers()->symbols(),
            ],
        ]);

        $status = Password::reset(
            [
                'correo' => $validated['correo'],
                'token' => $validated['token'],
                'password' => $validated['password'],
                'password_confirmation' => $request->input('password_confirmation'),
            ],
            function (User $user, string $password): void {
                $user->forceFill([
                    'password' => Hash::make($password),
                ])->save();

                event(new PasswordReset($user));
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'message' => 'El enlace no es válido o ya expiró. Solicita uno nuevo.',
            ], 422);
        }

        return response()->json([
            'message' => 'La contraseña se cambió correctamente.',
        ]);
    }
}
