<?php

namespace App\Http\Controllers;

use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;

class UserCollectionController extends Controller
{
    public function index(Request $request)
    {
        return MediaResource::collection(
            $request->user()->media()->with('creator')->get()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'media_id' => ['required', 'exists:media,id'],
        ]);

        $request->user()->media()->syncWithoutDetaching([$validated['media_id']]);

        return response()->json(['message' => 'Media berhasil ditambahkan ke koleksi.'], 201);
    }

    public function destroy(Request $request, Media $media)
    {
        $deleted = $request->user()->media()->detach($media->id);

        if (!$deleted) {
            return response()->json(['message' => 'Media tidak ditemukan di koleksi.'], 404);
        }

        return response()->json(['message' => 'Media dihapus dari koleksi.']);
    }
}
