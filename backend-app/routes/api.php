<?php

use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\AdminContentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ParentSettingsController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ProgressController;
use App\Http\Controllers\Api\SubscriptionController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', fn () => ['status' => 'ok', 'service' => 'qisas-kids-api']);

    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::get('/auth/me', [AuthController::class, 'me'])->middleware('qisas.parent.optional');

    Route::get('/catalog', [CatalogController::class, 'index']);
    Route::get('/prophets/{prophet}/story', [CatalogController::class, 'story']);
    Route::get('/duas', [CatalogController::class, 'duas']);
    Route::get('/sleep', [DashboardController::class, 'sleep']);

    Route::get('/profiles', [ProfileController::class, 'index'])->middleware('qisas.parent.optional');
    Route::post('/profiles', [ProfileController::class, 'store'])->middleware('qisas.parent.optional');
    Route::get('/profiles/{profile}', [ProfileController::class, 'show'])->middleware('qisas.parent.optional');
    Route::patch('/profiles/{profile}', [ProfileController::class, 'update'])->middleware('qisas.parent.optional');
    Route::delete('/profiles/{profile}', [ProfileController::class, 'destroy'])->middleware('qisas.parent.optional');
    Route::get('/profiles/{profile}/parent-dashboard', [DashboardController::class, 'parent'])->middleware('qisas.parent.optional');

    Route::post('/profiles/{profile}/progress/story', [ProgressController::class, 'completeStory'])->middleware('qisas.parent.optional');
    Route::post('/profiles/{profile}/progress/quiz', [ProgressController::class, 'completeQuiz'])->middleware('qisas.parent.optional');

    Route::post('/parent-settings', [ParentSettingsController::class, 'store'])->middleware('qisas.parent.optional');
    Route::post('/subscriptions', [SubscriptionController::class, 'store']);
    Route::get('/subscriptions/{subscription}', [SubscriptionController::class, 'show']);

    Route::prefix('admin')->middleware('qisas.admin')->group(function () {
        Route::post('/prophets', [AdminContentController::class, 'upsertProphet']);
        Route::post('/duas', [AdminContentController::class, 'upsertDua']);
        Route::post('/story-pages', [AdminContentController::class, 'upsertStoryPage']);
        Route::post('/quiz-questions', [AdminContentController::class, 'upsertQuizQuestion']);
    });
});
