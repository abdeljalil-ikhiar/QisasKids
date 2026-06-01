<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dua;
use App\Models\Prophet;
use App\Models\Quiz;
use App\Models\Story;
use Illuminate\Http\Request;

class AdminContentController extends Controller
{
    public function upsertProphet(Request $request)
    {
        $data = $request->validate([
            'slug' => ['required', 'string', 'max:80'],
            'name' => ['required', 'string', 'max:120'],
            'display_order' => ['required', 'integer', 'min:1'],
            'symbol' => ['nullable', 'string', 'max:40'],
            'image_url' => ['nullable', 'string'],
            'symbol_url' => ['nullable', 'string'],
            'is_premium' => ['boolean'],
            'is_active' => ['boolean'],
        ]);

        $data['symbol'] = $data['symbol'] ?: 'star';

        return Prophet::query()->updateOrCreate(['slug' => $data['slug']], $data);
    }

    public function upsertDua(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'category' => ['required', 'string', 'max:80'],
            'arabic' => ['required', 'string'],
            'transliteration' => ['required', 'string', 'max:255'],
            'translation' => ['nullable', 'string'],
            'audio_url' => ['nullable', 'string'],
            'symbol' => ['required', 'string', 'max:40'],
            'sort_order' => ['integer', 'min:1'],
        ]);

        return Dua::query()->updateOrCreate(['title' => $data['title']], $data);
    }

    public function upsertStoryPage(Request $request)
    {
        $data = $request->validate([
            'prophet' => ['required', 'string', 'max:80'],
            'title' => ['required', 'string', 'max:160'],
            'summary' => ['nullable', 'string'],
            'reading_minutes' => ['nullable', 'integer', 'min:1', 'max:60'],
            'page_number' => ['required', 'integer', 'min:1'],
            'body' => ['required', 'string'],
            'audio_url' => ['nullable', 'string'],
            'audio_duration' => ['nullable', 'string', 'max:16'],
        ]);

        $prophet = $this->findProphet($data['prophet']);
        $story = Story::query()->updateOrCreate(
            ['prophet_id' => $prophet->id],
            [
                'title' => $data['title'],
                'summary' => $data['summary'] ?? null,
                'reading_minutes' => $data['reading_minutes'] ?? 5,
            ]
        );

        return $story->pages()->updateOrCreate(
            ['page_number' => $data['page_number']],
            [
                'body' => $data['body'],
                'audio_url' => $data['audio_url'] ?? null,
                'audio_duration' => $data['audio_duration'] ?? null,
            ]
        );
    }

    public function upsertQuizQuestion(Request $request)
    {
        $data = $request->validate([
            'prophet' => ['required', 'string', 'max:80'],
            'quiz_title' => ['nullable', 'string', 'max:160'],
            'prompt' => ['required', 'string'],
            'choices' => ['required', 'array', 'min:2', 'max:5'],
            'choices.*' => ['required', 'string', 'max:255'],
            'answer_index' => ['required', 'integer', 'min:0', 'max:4'],
            'sort_order' => ['required', 'integer', 'min:1'],
        ]);

        if ($data['answer_index'] >= count($data['choices'])) {
            abort(422, 'answer_index must point to an existing choice.');
        }

        $prophet = $this->findProphet($data['prophet']);
        $quiz = Quiz::query()->updateOrCreate(
            ['prophet_id' => $prophet->id],
            ['title' => $data['quiz_title'] ?? "Quiz {$prophet->name}"]
        );

        return $quiz->questions()->updateOrCreate(
            ['sort_order' => $data['sort_order']],
            [
                'type' => 'qcm',
                'prompt' => $data['prompt'],
                'choices' => $data['choices'],
                'answer_index' => $data['answer_index'],
            ]
        );
    }

    private function findProphet(string $value): Prophet
    {
        return is_numeric($value)
            ? Prophet::query()->whereKey((int) $value)->firstOrFail()
            : Prophet::query()->where('slug', $value)->firstOrFail();
    }
}
