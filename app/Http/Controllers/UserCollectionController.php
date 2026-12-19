<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Media;
use Illuminate\Http\Request;
use App\Http\Resources\MediaResource;

class UserCollectionController extends Controller
{
    // Menampilkan koleksi media milik user
    public function index(User $user)
    {
        $media = $user->media()->with('users')->get();

        return MediaResource::collection($media);
    }

    // Menambahkan media ke koleksi user
    public function store(Request $request, User $user)
    {
        $validated = $request->validate([
            'media_id' => ['required', 'exists:media,id'],
        ]);

        $media = Media::findOrFail($validated['media_id']);

        // Mencegah media yang sama ditambahkan berulang kali
        if ($user->media()->where('media.id', $media->id)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada di koleksi user.'
            ], 409);
        }

        // Menambahkan relasi menggunakan attach()
        $user->media()->attach($media->id);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi.',
            'data' => new MediaResource($media),
        ], 201);
    }

    // Menghapus media dari koleksi user
    public function destroy(User $user, Media $media)
    {
        $deleted = $user->media()->detach($media->id);

        if ($deleted === 0) {
            return response()->json([
                'message' => 'Media tidak ditemukan di koleksi user.'
            ], 404);
        }

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi.',
        ]);
    }
}
