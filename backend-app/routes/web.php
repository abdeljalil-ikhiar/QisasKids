<?php

use App\Http\Controllers\AdminDashboardController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/admin-login', [AdminDashboardController::class, 'login'])->name('admin-login');
Route::post('/admin-login', [AdminDashboardController::class, 'authenticate']);
Route::post('/admin-logout', [AdminDashboardController::class, 'logout'])->name('admin-logout');
Route::get('/admin-dashboard', [AdminDashboardController::class, 'index'])->name('admin-dashboard');
Route::get('/admin-dashboard/prophets', [AdminDashboardController::class, 'prophetsPage'])->name('admin-dashboard.prophets');
Route::get('/admin-dashboard/stories', [AdminDashboardController::class, 'storiesPage'])->name('admin-dashboard.stories');
Route::get('/admin-dashboard/quiz', [AdminDashboardController::class, 'quizPage'])->name('admin-dashboard.quiz');
Route::get('/admin-dashboard/duas', [AdminDashboardController::class, 'duasPage'])->name('admin-dashboard.duas');
Route::get('/admin-dashboard/preview', [AdminDashboardController::class, 'previewPage'])->name('admin-dashboard.preview');
Route::post('/admin-dashboard/prophet', [AdminDashboardController::class, 'prophet']);
Route::post('/admin-dashboard/story-page', [AdminDashboardController::class, 'storyPage']);
Route::post('/admin-dashboard/quiz-question', [AdminDashboardController::class, 'quizQuestion']);
Route::post('/admin-dashboard/dua', [AdminDashboardController::class, 'dua']);
Route::delete('/admin-dashboard/story-pages/{page}', [AdminDashboardController::class, 'deleteStoryPage']);
Route::delete('/admin-dashboard/quiz-questions/{question}', [AdminDashboardController::class, 'deleteQuizQuestion']);
Route::delete('/admin-dashboard/duas/{dua}', [AdminDashboardController::class, 'deleteDua']);
Route::delete('/admin-dashboard/prophets/{prophet}', [AdminDashboardController::class, 'deleteProphet']);
