<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\SignupRequest;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function user(Request $request)
    {
        return $request->user();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function signup(SignupRequest $request)
    {
        $validated = $request->validated();

        $user = User::create([
            'username' => $validated['username'],
            'password' => Hash::make($validated['password']),
        ]);

        $request->session()->regenerate();

        Auth::login($user);

        return response()->json(["message" => "User created!"], 201);
    }

    public function login(LoginRequest $request)
    {
        $validated = $request->validated();

        if (!Auth::attempt($validated))
        {
            throw ValidationException::withMessages(['login' => 'Invalid credentials']);
        }
        $request->session()->regenerate();
        return response()->json(["message" => "User logged in!", "user" => Auth::user()], 200);

    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return response()->json(["message" => "User logged out!"], 200);
    }
}
