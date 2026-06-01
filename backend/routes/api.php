<?php

use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ProgressController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', fn () => ['status' => 'ok', 'service' => 'qisas-kids-api']);

    Route::get('/catalog', [CatalogController::class, 'index']);
    Route::get('/prophets/{prophet}/story', [CatalogController::class, 'story']);
    Route::get('/duas', [CatalogController::class, 'duas']);

    Route::post('/profiles', [ProfileController::class, 'store']);
    Route::get('/profiles/{profile}', [ProfileController::class, 'show']);

    Route::post('/profiles/{profile}/progress/story', [ProgressController::class, 'completeStory']);
    Route::post('/profiles/{profile}/progress/quiz', [ProgressController::class, 'completeQuiz']);
});
