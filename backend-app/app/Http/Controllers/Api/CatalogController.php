<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dua;
use App\Models\Prophet;

class CatalogController extends Controller
{
    public function index()
    {
        return [
            'prophets' => Prophet::query()
                ->where('is_active', true)
                ->orderBy('display_order')
                ->with('story:id,prophet_id,title,summary,reading_minutes')
                ->get(),
        ];
    }

    public function story(string $prophet)
    {
        $query = Prophet::query();

        $record = is_numeric($prophet)
            ? $query->whereKey((int) $prophet)->firstOrFail()
            : $query->where('slug', $prophet)->firstOrFail();

        return $record->load(['story.pages', 'quizzes.questions']);
    }

    public function duas()
    {
        return [
            'duas' => Dua::query()->orderBy('category')->orderBy('sort_order')->get(),
        ];
    }
}
