<?php

use App\Http\Controllers\CommentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TicketAssignmentController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\TicketStatusController;
use Illuminate\Support\Facades\Route;

Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

// Full resourceful CRUD -> tickets.index / create / store / show / edit / update / destroy.
Route::resource('tickets', TicketController::class);

// Focused actions on a single ticket.
Route::post('tickets/{ticket}/comments', [CommentController::class, 'store'])
    ->name('tickets.comments.store');
Route::patch('tickets/{ticket}/status', TicketStatusController::class)
    ->name('tickets.status.update');
Route::patch('tickets/{ticket}/assignee', TicketAssignmentController::class)
    ->name('tickets.assignee.update');
