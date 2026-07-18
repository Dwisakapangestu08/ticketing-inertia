<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

abstract class Controller
{
    // Enables $this->authorize(...) inside controllers so policy checks read
    // as one-liners at the top of each action.
    use AuthorizesRequests;
}
