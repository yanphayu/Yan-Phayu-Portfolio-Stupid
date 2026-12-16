<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SettingController extends Controller
{
    public const ALLOWED_SKILLS_STYLES = [
        'sphere',
        'aurora-helix',
        'cyber-grid',
        'orbital-rings',
        'liquid-wave',
        'vortex-tunnel',
    ];

    public const ALLOWED_PROJECTS_STYLES = [
        'spiral',
        'prism-deck',
        'architect-planes',
        'celestial-arc',
        'liquid-ribbon',
        'tesla-arc',
        'museum-rotunda',
    ];

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => $this->currentSettings(),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'skillsStyle' => ['sometimes', 'string', Rule::in(self::ALLOWED_SKILLS_STYLES)],
            'projectsStyle' => ['sometimes', 'string', Rule::in(self::ALLOWED_PROJECTS_STYLES)],
        ]);

        if (isset($validated['skillsStyle'])) {
            Setting::setValue('skills_style', $validated['skillsStyle']);
        }
        if (isset($validated['projectsStyle'])) {
            Setting::setValue('projects_style', $validated['projectsStyle']);
        }

        return response()->json([
            'data' => $this->currentSettings(),
        ]);
    }

    private function currentSettings(): array
    {
        $skillsStyle = Setting::getValue('skills_style', 'sphere');
        if (! in_array($skillsStyle, self::ALLOWED_SKILLS_STYLES, true)) {
            $skillsStyle = 'sphere';
        }

        $projectsStyle = Setting::getValue('projects_style', 'spiral');
        if (! in_array($projectsStyle, self::ALLOWED_PROJECTS_STYLES, true)) {
            $projectsStyle = 'spiral';
        }

        return [
            'skillsStyle' => $skillsStyle,
            'projectsStyle' => $projectsStyle,
        ];
    }
}
