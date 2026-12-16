<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SkillController extends Controller
{
    private const ALLOWED_GLYPHS = [
        // Languages (1-20)
        'c-arc', 'cpp-plus', 'cup', 'wave', 'spark',
        'ts-badge', 'rust-gear', 'go-bolt', 'swift-wing', 'kotlin-kite',
        'ruby-gem', 'csharp-hash', 'dart-arrow', 'lua-moon', 'shell-prompt',
        'binary-bits', 'cpu-chip', 'memory-ram', 'pointer-ref', 'algo-tree',
        // Frontend (21-40)
        'layers', 'grid', 'columns', 'orbit', 'chevron',
        'tailwind-breeze', 'svelte-flame', 'angular-shield', 'nextjs-tri', 'vite-bolt',
        'sass-curl', 'browser-win', 'responsive-dev', 'palette-ui', 'pen-vector',
        'figma-nodes', 'motion-curve', 'type-serif', 'layout-split', 'a11y-ring',
        // Backend (41-60)
        'brackets', 'cube', 'node-hex', 'express-route', 'django-arch',
        'spring-leaf', 'graphql-hex', 'rest-bridge', 'webhook-hook', 'socket-pulse',
        'auth-key', 'jwt-seal', 'queue-flow', 'cron-clock', 'micro-mesh',
        'cache-flash', 'proxy-gate', 'mail-plane', 'pdf-doc', 'upload-cloud',
        // Data (61-80)
        'stack', 'vault', 'sqlite-feather', 'mongo-leaf', 'redis-cube',
        'table-schema', 'query-lens', 'index-btree', 'chart-bar', 'chart-line',
        'chart-pie', 'pipeline-etl', 'warehouse-hub', 'stream-kafka', 'spreadsheet',
        'json-braces', 'graph-db', 'backup-sync', 'fintech-coin', 'bank-pillar',
        // DevOps & AI (81-100)
        'git-branch', 'github-octo', 'docker-box', 'k8s-wheel', 'linux-core',
        'nginx-flow', 'aws-cloud', 'vercel-delta', 'ci-loop', 'test-flask',
        'bug-radar', 'lock-shield', 'firewall-wall', 'ssl-cert', 'webgl-prism',
        'shader-wave', 'mesh-sphere', 'ai-brain', 'neural-net', 'compass-star',
    ];

    public function index(): JsonResponse
    {
        $skills = Skill::orderBy('sort_order')->orderBy('id')->get();

        return response()->json([
            'data' => $skills->values()->map(fn (Skill $s, int $i) => $s->toApiArray($i)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateSkill($request);
        $nextOrder = (int) (Skill::max('sort_order') ?? 0) + 1;

        $skill = Skill::create([
            'slug' => $this->uniqueSlug($validated['name']),
            'name' => $validated['name'],
            'category' => $validated['category'],
            'glyph' => $validated['glyph'],
            'focus' => $validated['focus'] ?? '',
            'summary' => $validated['summary'],
            'capabilities' => $this->cleanStringList($validated['capabilities']),
            'tools' => $this->cleanStringList($validated['tools']),
            'sort_order' => $validated['sortOrder'] ?? $nextOrder,
        ]);

        return response()->json([
            'data' => $skill->toApiArray($this->positionOf($skill)),
        ], 201);
    }

    public function update(Request $request, Skill $skill): JsonResponse
    {
        $validated = $this->validateSkill($request);

        $skill->update([
            'slug' => $skill->name !== $validated['name']
                ? $this->uniqueSlug($validated['name'], $skill->id)
                : $skill->slug,
            'name' => $validated['name'],
            'category' => $validated['category'],
            'glyph' => $validated['glyph'],
            'focus' => $validated['focus'] ?? '',
            'summary' => $validated['summary'],
            'capabilities' => $this->cleanStringList($validated['capabilities']),
            'tools' => $this->cleanStringList($validated['tools']),
            'sort_order' => $validated['sortOrder'] ?? $skill->sort_order,
        ]);

        return response()->json([
            'data' => $skill->fresh()->toApiArray($this->positionOf($skill)),
        ]);
    }

    public function destroy(Skill $skill): JsonResponse
    {
        $skill->delete();

        return response()->json(['message' => 'Skill deleted.']);
    }

    private function validateSkill(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'category' => ['required', 'string', 'max:40'],
            'glyph' => ['required', 'string', Rule::in(self::ALLOWED_GLYPHS)],
            'focus' => ['nullable', 'string', 'max:120'],
            'summary' => ['required', 'string', 'max:1000'],
            'capabilities' => ['required', 'array', 'min:1'],
            'capabilities.*' => ['string', 'max:240'],
            'tools' => ['required', 'array', 'min:1'],
            'tools.*' => ['string', 'max:60'],
            'sortOrder' => ['nullable', 'integer', 'min:0', 'max:9999'],
        ]);
    }

    private function cleanStringList(array $items): array
    {
        return array_values(array_filter(array_map('trim', $items), fn (string $v) => $v !== ''));
    }

    private function uniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug(str_replace(['++', '#'], ['pp', 'sharp'], $name));
        if ($base === '') {
            $base = 'skill';
        }
        $slug = $base;
        $n = 2;
        while (
            Skill::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$n}";
            $n++;
        }

        return $slug;
    }

    private function positionOf(Skill $skill): int
    {
        $ids = Skill::orderBy('sort_order')->orderBy('id')->pluck('id')->all();
        $pos = array_search($skill->id, $ids, true);

        return $pos === false ? 0 : (int) $pos;
    }
}
