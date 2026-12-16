<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProjectController extends Controller
{
    private const ALLOWED_ARTS = [
        // Orbital (1-10)
        'rings', 'eclipse', 'astrolabe', 'comet', 'constellation',
        'pulsar', 'binary-orbit', 'solar-arc', 'crescent-halo', 'zenith-compass',
        // Waves (11-20)
        'waves', 'sine-ribbon', 'interference', 'topo-contours', 'ripple-pond',
        'sound-spectrum', 'aurora-curtain', 'tide-strata', 'drift-stream', 'harmonic-crest',
        // Geometry (21-30)
        'grid', 'isometric-cube', 'hex-lattice', 'diamond-mesh', 'perspective-floor',
        'voronoi-frame', 'architect-blueprint', 'golden-rect', 'tessellation', 'monolith-gates',
        // Dials (31-40)
        'dial', 'chronograph', 'radar-sweep', 'gyroscope', 'sun-dial',
        'azimuth-gauge', 'pendulum-arc', 'metronome', 'sextant', 'calibrated-ring',
        // Data (41-50)
        'bars', 'candlestick', 'area-curve', 'radial-chart', 'scatter-matrix',
        'waterfall-bars', 'pulse-monitor', 'ledger-columns', 'treemap-blocks', 'trend-channel',
        // Spirals (51-60)
        'spiral', 'fibonacci-arcs', 'lissajous', 'rose-curve', 'spirograph',
        'vortex-tunnel', 'mobius-loop', 'torus-knot', 'fractal-branch', 'hyperbolic-web',
        // Networks (61-70)
        'circuit-trace', 'neural-mesh', 'node-cluster', 'data-bus', 'server-rack',
        'packet-stream', 'logic-gate', 'microchip-die', 'fiber-bundle', 'star-topology',
        // Optics (71-80)
        'prism-beam', 'lens-flare', 'caustic-ray', 'mirror-facets', 'aperture-blades',
        'crystal-shard', 'laser-fan', 'refraction-slab', 'halo-burst', 'spectrum-slit',
        // Interface (81-90)
        'window-cascade', 'terminal-frame', 'wireframe-card', 'split-layout', 'code-braces',
        'timeline-track', 'kanban-lanes', 'mobile-frame', 'cursor-trail', 'slider-deck',
        // Editorial (91-100)
        'archway', 'staircase', 'ribbon-fold', 'pillar-colonade', 'balance-scale',
        'hourglass', 'infinity-band', 'folded-plane', 'eclipse-totem', 'horizon-sun',
    ];

    public function index(): JsonResponse
    {
        $projects = Project::orderBy('sort_order')->orderBy('id')->get();

        return response()->json([
            'data' => $projects->values()->map(fn (Project $p, int $i) => $p->toApiArray($i)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateProject($request);
        $nextOrder = (int) (Project::max('sort_order') ?? 0) + 1;

        $project = Project::create([
            'slug' => $this->uniqueSlug($validated['title']),
            'title' => $validated['title'],
            'year' => $validated['year'],
            'tags' => $this->cleanStringList($validated['tags']),
            'summary' => $validated['summary'],
            'highlights' => $this->cleanStringList($validated['highlights']),
            'art' => $validated['art'],
            'github_url' => $validated['githubUrl'] ?: null,
            'live_url' => $validated['liveUrl'] ?: null,
            'sort_order' => $validated['sortOrder'] ?? $nextOrder,
        ]);

        return response()->json([
            'data' => $project->toApiArray($this->positionOf($project)),
        ], 201);
    }

    public function update(Request $request, Project $project): JsonResponse
    {
        $validated = $this->validateProject($request);

        $project->update([
            'slug' => $project->title !== $validated['title']
                ? $this->uniqueSlug($validated['title'], $project->id)
                : $project->slug,
            'title' => $validated['title'],
            'year' => $validated['year'],
            'tags' => $this->cleanStringList($validated['tags']),
            'summary' => $validated['summary'],
            'highlights' => $this->cleanStringList($validated['highlights']),
            'art' => $validated['art'],
            'github_url' => $validated['githubUrl'] ?: null,
            'live_url' => $validated['liveUrl'] ?: null,
            'sort_order' => $validated['sortOrder'] ?? $project->sort_order,
        ]);

        return response()->json([
            'data' => $project->fresh()->toApiArray($this->positionOf($project)),
        ]);
    }

    public function destroy(Project $project): JsonResponse
    {
        $project->delete();

        return response()->json(['message' => 'Project deleted.']);
    }

    private function validateProject(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'year' => ['required', 'string', 'max:16'],
            'tags' => ['required', 'array', 'min:1'],
            'tags.*' => ['string', 'max:40'],
            'summary' => ['required', 'string', 'max:1200'],
            'highlights' => ['required', 'array', 'min:1'],
            'highlights.*' => ['string', 'max:260'],
            'art' => ['required', 'string', Rule::in(self::ALLOWED_ARTS)],
            'githubUrl' => ['nullable', 'url', 'max:255'],
            'liveUrl' => ['nullable', 'url', 'max:255'],
            'sortOrder' => ['nullable', 'integer', 'min:0', 'max:9999'],
        ]);
    }

    private function cleanStringList(array $items): array
    {
        return array_values(array_filter(array_map('trim', $items), fn (string $v) => $v !== ''));
    }

    private function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'project';
        $slug = $base;
        $n = 2;
        while (
            Project::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$n}";
            $n++;
        }

        return $slug;
    }

    private function positionOf(Project $project): int
    {
        $ids = Project::orderBy('sort_order')->orderBy('id')->pluck('id')->all();
        $pos = array_search($project->id, $ids, true);

        return $pos === false ? 0 : (int) $pos;
    }
}
