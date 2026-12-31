<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CreatorMediaController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserCollectionController;
use Illuminate\Support\Facades\Route;

// Public endpoints
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{medium}', [MediaController::class, 'show']);

// Authenticated endpoints
Route::middleware('auth:api')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/collection', [UserCollectionController::class, 'index']);
    Route::post('/collection', [UserCollectionController::class, 'store']);
    Route::delete('/collection/{media}', [UserCollectionController::class, 'destroy']);

    // Creator-only endpoints
    Route::middleware('role:creator')->prefix('creator')->group(function () {
        Route::get('/media', [CreatorMediaController::class, 'index']);
        Route::post('/media', [CreatorMediaController::class, 'store']);
        Route::patch('/media/{medium}', [CreatorMediaController::class, 'update']);
        Route::delete('/media/{medium}', [CreatorMediaController::class, 'destroy']);
    });
});
