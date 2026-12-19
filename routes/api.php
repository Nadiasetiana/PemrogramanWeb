<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserCollectionController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// CRUD Media
Route::apiResource('media', MediaController::class);

// Koleksi Media milik User
Route::post('/users/{user}/collection', [UserCollectionController::class, 'store']);
Route::delete('/users/{user}/collection/{media}', [UserCollectionController::class, 'destroy']);
Route::get('/users/{user}/collection', [UserCollectionController::class, 'index']);
