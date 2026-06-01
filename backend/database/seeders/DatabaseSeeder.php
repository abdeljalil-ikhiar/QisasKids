<?php

namespace Database\Seeders;

use App\Models\Dua;
use App\Models\Prophet;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $prophets = [
            ['adam', 'Adam', 'tree', false],
            ['nuh', 'Nouh', 'boat', false],
            ['ibrahim', 'Ibrahim', 'star', true],
            ['musa', 'Moussa', 'staff', true],
            ['issa', 'Issa', 'palm', true],
            ['muhammad', 'Mohammed', 'kaaba', true],
        ];

        foreach ($prophets as $index => [$slug, $name, $symbol, $premium]) {
            $prophet = Prophet::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $name,
                    'display_order' => $index + 1,
                    'symbol' => $symbol,
                    'is_premium' => $premium,
                    'is_active' => true,
                ]
            );

            $story = $prophet->story()->updateOrCreate([], [
                'title' => "Histoire de {$name}",
                'summary' => 'Récit doux et adapté aux enfants, à remplacer par le contenu éditorial final.',
                'reading_minutes' => 5,
            ]);

            $story->pages()->updateOrCreate(['page_number' => 1], [
                'body' => 'Texte de démonstration. Le récit final sera fourni par le maître d’ouvrage avec ses sources.',
                'audio_duration' => '1:24',
            ]);

            $quiz = $prophet->quizzes()->updateOrCreate([], ['title' => "Quiz {$name}"]);
            foreach ([
                ["{$name} nous apprend une valeur importante.", ['Vrai', 'Faux'], 0],
                ["Dans l'histoire de {$name}, la patience est une bonne qualité.", ['Vrai', 'Faux'], 0],
                ["L'application doit montrer le visage des prophètes.", ['Vrai', 'Faux'], 1],
                ["Quand une chose est difficile, on peut demander l'aide d'Allah.", ['Vrai', 'Faux'], 0],
                ["Dire la vérité et faire le bien sont de bonnes actions.", ['Vrai', 'Faux'], 0],
            ] as $sort => [$prompt, $choices, $answerIndex]) {
                $quiz->questions()->updateOrCreate(['sort_order' => $sort + 1], [
                    'type' => 'qcm',
                    'prompt' => $prompt,
                    'choices' => $choices,
                    'answer_index' => $answerIndex,
                ]);
            }
        }

        $duas = [
            ['repas', 'Avant de manger', 'بسم الله', 'Bismillah', 'Au nom d’Allah', 'plate', 1],
            ['soir', 'Avant de dormir', 'باسمك اللهم', 'Bismika Allahumma', 'En Ton nom, ô Allah', 'moon', 2],
            ['matin', 'Au réveil', 'الحمد لله', 'Alhamdulillah', 'Louange à Allah', 'sun', 3],
        ];

        foreach ($duas as [$category, $title, $arabic, $transliteration, $translation, $symbol, $sort]) {
            Dua::query()->updateOrCreate(['title' => $title], compact('category', 'arabic', 'transliteration', 'translation', 'symbol') + ['sort_order' => $sort]);
        }
    }
}
