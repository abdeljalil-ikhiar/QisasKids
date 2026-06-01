<?php

namespace App\Http\Controllers;

use App\Models\Dua;
use App\Models\Prophet;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\Story;
use App\Models\StoryPage;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

class AdminDashboardController extends Controller
{
    private function ensureAdmin(Request $request): void
    {
        $expected = config('services.qisas.admin_token');
        $tokenMatches = $expected && hash_equals($expected, (string) $request->input('token'));

        if (!$request->session()->get('qisas_admin') && !$tokenMatches) {
            abort(403, 'Admin login required.');
        }
    }

    private function redirectBack(Request $request)
    {
        return back();
    }

    public function login()
    {
        return view('admin-login');
    }

    public function authenticate(Request $request)
    {
        $data = $request->validate(['password' => ['required', 'string']]);

        if (!hash_equals((string) config('services.qisas.admin_password'), $data['password'])) {
            return back()->withErrors(['password' => 'Mot de passe incorrect.']);
        }

        $request->session()->put('qisas_admin', true);

        return redirect()->route('admin-dashboard');
    }

    public function logout(Request $request)
    {
        $request->session()->forget('qisas_admin');

        return redirect()->route('admin-login');
    }

    public function index(Request $request)
    {
        $this->ensureAdmin($request);

        return $this->adminView($request, 'overview');
    }

    public function prophetsPage(Request $request)
    {
        $this->ensureAdmin($request);

        return $this->adminView($request, 'prophets');
    }

    public function storiesPage(Request $request)
    {
        $this->ensureAdmin($request);

        return $this->adminView($request, 'stories');
    }

    public function quizPage(Request $request)
    {
        $this->ensureAdmin($request);

        return $this->adminView($request, 'quiz');
    }

    public function duasPage(Request $request)
    {
        $this->ensureAdmin($request);

        return $this->adminView($request, 'duas');
    }

    public function previewPage(Request $request)
    {
        $this->ensureAdmin($request);

        return $this->adminView($request, 'preview');
    }

    private function adminView(Request $request, string $page)
    {
        return view('admin-dashboard', [
            'token' => $request->input('token'),
            'page' => $page,
            'prophets' => Prophet::query()->with(['story.pages', 'quizzes.questions'])->orderBy('display_order')->get(),
            'duas' => Dua::query()->orderBy('category')->orderBy('sort_order')->get(),
        ]);
    }

    public function prophet(Request $request)
    {
        $this->ensureAdmin($request);

        $data = $request->validate([
            'slug' => ['nullable', 'string', 'max:80'],
            'name' => ['required', 'string', 'max:120'],
            'display_order' => ['required', 'integer', 'min:1'],
            'symbol' => ['nullable', 'string', 'max:40'],
            'image_url' => ['nullable', 'string'],
            'symbol_url' => ['nullable', 'string'],
            'image_file' => ['nullable', 'image', 'max:10240'],
            'symbol_file' => ['nullable', 'image', 'max:10240'],
            'is_premium' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $imageUrl = $this->uploadedUrl($request->file('image_file'), 'images') ?? ($data['image_url'] ?? null);
        $symbolUrl = $this->uploadedUrl($request->file('symbol_file'), 'symbols') ?? ($data['symbol_url'] ?? null);

        $slug = Str::slug($data['slug'] ?: $data['name']);

        Prophet::query()->updateOrCreate(['slug' => $slug], [
            'name' => $data['name'],
            'display_order' => $data['display_order'],
            'symbol' => ($data['symbol'] ?? null) ?: 'star',
            'symbol_url' => $symbolUrl,
            'image_url' => $imageUrl,
            'is_premium' => (bool) ($data['is_premium'] ?? false),
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]);

        return $this->redirectBack($request);
    }

    public function storyPage(Request $request)
    {
        $this->ensureAdmin($request);

        $data = $request->validate([
            'prophet' => ['required', 'string', 'max:80'],
            'title' => ['required', 'string', 'max:160'],
            'summary' => ['nullable', 'string'],
            'reading_minutes' => ['nullable', 'integer', 'min:1', 'max:60'],
            'page_number' => ['required', 'integer', 'min:1'],
            'body' => ['required', 'string'],
            'audio_url' => ['nullable', 'string'],
            'image_url' => ['nullable', 'string'],
            'audio_duration' => ['nullable', 'string', 'max:16'],
            'audio_file' => ['nullable', 'file', 'mimes:mp3,aac,m4a,wav,ogg', 'max:51200'],
            'image_file' => ['nullable', 'image', 'max:10240'],
        ]);

        $prophet = $this->findProphet($data['prophet']);
        $story = Story::query()->updateOrCreate(
            ['prophet_id' => $prophet->id],
            [
                'title' => $data['title'],
                'summary' => $data['summary'] ?? null,
                'reading_minutes' => $data['reading_minutes'] ?? 5,
                'image_url' => $data['image_url'] ?? null,
            ]
        );

        $story->pages()->updateOrCreate(
            ['page_number' => $data['page_number']],
            [
                'body' => $data['body'],
                'audio_url' => $this->uploadedUrl($request->file('audio_file'), 'audio') ?? ($data['audio_url'] ?? null),
                'image_url' => $this->uploadedUrl($request->file('image_file'), 'images') ?? ($data['image_url'] ?? null),
                'audio_duration' => $data['audio_duration'] ?? null,
            ]
        );

        return $this->redirectBack($request);
    }

    public function quizQuestion(Request $request)
    {
        $this->ensureAdmin($request);

        $data = $request->validate([
            'prophet' => ['required', 'string', 'max:80'],
            'prompt' => ['required', 'string'],
            'choices' => ['required', 'string'],
            'answer_index' => ['required', 'integer', 'min:0', 'max:4'],
            'sort_order' => ['required', 'integer', 'min:1'],
        ]);

        $choices = array_values(array_filter(array_map('trim', explode('|', $data['choices']))));
        if ($data['answer_index'] >= count($choices)) {
            abort(422, 'answer_index must point to an existing choice.');
        }

        $prophet = $this->findProphet($data['prophet']);
        $quiz = Quiz::query()->updateOrCreate(['prophet_id' => $prophet->id], ['title' => "Quiz {$prophet->name}"]);
        $quiz->questions()->updateOrCreate(
            ['sort_order' => $data['sort_order']],
            ['type' => 'qcm', 'prompt' => $data['prompt'], 'choices' => $choices, 'answer_index' => $data['answer_index']]
        );

        return $this->redirectBack($request);
    }

    public function dua(Request $request)
    {
        $this->ensureAdmin($request);

        $data = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'category' => ['required', 'string', 'max:80'],
            'arabic' => ['required', 'string'],
            'transliteration' => ['required', 'string', 'max:255'],
            'translation' => ['nullable', 'string'],
            'audio_url' => ['nullable', 'string'],
            'image_url' => ['nullable', 'string'],
            'symbol_url' => ['nullable', 'string'],
            'symbol' => ['nullable', 'string', 'max:40'],
            'sort_order' => ['required', 'integer', 'min:1'],
            'audio_file' => ['nullable', 'file', 'mimes:mp3,aac,m4a,wav,ogg', 'max:51200'],
            'image_file' => ['nullable', 'image', 'max:10240'],
            'symbol_file' => ['nullable', 'image', 'max:10240'],
        ]);

        $data['audio_url'] = $this->uploadedUrl($request->file('audio_file'), 'audio') ?? ($data['audio_url'] ?? null);
        $data['image_url'] = $this->uploadedUrl($request->file('image_file'), 'images') ?? ($data['image_url'] ?? null);
        $data['symbol_url'] = $this->uploadedUrl($request->file('symbol_file'), 'symbols') ?? ($data['symbol_url'] ?? null);
        $data['symbol'] = ($data['symbol'] ?? null) ?: 'star';

        Dua::query()->updateOrCreate(['title' => $data['title']], collect($data)->except('audio_file', 'image_file', 'symbol_file')->all());

        return $this->redirectBack($request);
    }

    public function deleteStoryPage(Request $request, StoryPage $page)
    {
        $this->ensureAdmin($request);
        $page->delete();

        return $this->redirectBack($request);
    }

    public function deleteQuizQuestion(Request $request, QuizQuestion $question)
    {
        $this->ensureAdmin($request);
        $question->delete();

        return $this->redirectBack($request);
    }

    public function deleteDua(Request $request, Dua $dua)
    {
        $this->ensureAdmin($request);
        $dua->delete();

        return $this->redirectBack($request);
    }

    public function deleteProphet(Request $request, Prophet $prophet)
    {
        $this->ensureAdmin($request);
        $prophet->delete();

        return $this->redirectBack($request);
    }

    private function uploadedUrl(?UploadedFile $file, string $folder): ?string
    {
        if (!$file) {
            return null;
        }

        $directory = public_path("uploads/{$folder}");
        if (!is_dir($directory)) {
            mkdir($directory, 0775, true);
        }

        $name = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME));
        $filename = $name . '-' . Str::random(8) . '.' . $file->getClientOriginalExtension();
        $file->move($directory, $filename);

        return "/uploads/{$folder}/{$filename}";
    }

    private function findProphet(string $value): Prophet
    {
        return is_numeric($value)
            ? Prophet::query()->whereKey((int) $value)->firstOrFail()
            : Prophet::query()->where('slug', $value)->firstOrFail();
    }
}
