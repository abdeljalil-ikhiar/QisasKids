<?php

namespace Database\Seeders;

use App\Models\Dua;
use App\Models\AudioAsset;
use App\Models\Badge;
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
                'summary' => "Un récit court et doux pour découvrir {$name} avec respect, patience et confiance en Allah.",
                'reading_minutes' => 5,
            ]);

            foreach ([
                1 => "{$name} nous rappelle que la foi grandit avec la patience. L'enfant avance pas à pas dans une histoire paisible, sans image de prophète, seulement avec des symboles et des paysages.",
                2 => "Dans ce récit, chaque choix invite à réfléchir: écouter, faire le bien et garder confiance même quand le chemin paraît difficile.",
                3 => "À la fin, l'enfant retient une valeur simple à pratiquer aujourd'hui: remercier Allah, dire la vérité et prendre soin des autres.",
            ] as $pageNumber => $body) {
                $story->pages()->updateOrCreate(['page_number' => $pageNumber], [
                    'body' => $body,
                    'audio_duration' => '1:24',
                ]);
            }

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

        foreach ([
            ['ami-adam', "Ami d'Adam", 'tree', 4],
            ['ami-nouh', 'Ami de Nouh', 'boat', 8],
            ['sage-ibrahim', "Sage d'Ibrahim", 'star', 16],
        ] as [$slug, $title, $symbol, $requiredStars]) {
            Badge::query()->updateOrCreate(['slug' => $slug], [
                'title' => $title,
                'symbol' => $symbol,
                'required_stars' => $requiredStars,
            ]);
        }

        foreach ([
            ['Pluie legere', 'pending://audio/pluie-legere.mp3', '10:00'],
            ['Vagues douces', 'pending://audio/vagues-douces.mp3', '10:00'],
            ['Nuit calme', 'pending://audio/nuit-calme.mp3', '10:00'],
        ] as [$title, $url, $duration]) {
            AudioAsset::query()->updateOrCreate(['title' => $title], [
                'kind' => 'ambience',
                'url' => $url,
                'duration' => $duration,
            ]);
        }
    }
}
