<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CreatorMediaController extends Controller
{
    public function index(Request $request)
    {
        $media = Media::where('creator_id', $request->user()->id)
            ->latest()->get();

        return MediaResource::collection($media);
    }

    public function store(StoreMediaRequest $request)
    {
        $data = $request->validated();
        if ($request->hasFile('cover')) {
            $data['cover_path'] = $request->file('cover')->store('covers', 'public');
        }
        unset($data['cover']);

        $data['creator_id'] = $request->user()->id;
        $media = Media::create($data);

        return (new MediaResource($media))
            ->response()->setStatusCode(201);
    }

    public function update(UpdateMediaRequest $request, Media $medium)
    {
        abort_unless($medium->creator_id === $request->user()->id, 403,
            'Anda hanya dapat mengubah konten milik sendiri.');

        $data = $request->validated();
        if ($request->hasFile('cover')) {
            if ($medium->cover_path) {
                Storage::disk('public')->delete($medium->cover_path);
            }
            $data['cover_path'] = $request->file('cover')->store('covers', 'public');
        }
        unset($data['cover']);

        $medium->update($data);

        return new MediaResource($medium->fresh());
    }

    public function destroy(Request $request, Media $medium)
    {
        abort_unless($medium->creator_id === $request->user()->id, 403,
            'Anda hanya dapat menghapus konten milik sendiri.');

        if ($medium->cover_path) {
            Storage::disk('public')->delete($medium->cover_path);
        }

        $medium->delete();

        return response()->json(['message' => 'Konten berhasil dihapus.']);
    }
}
