<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $fillable = [
        'slug',
        'title',
        'year',
        'tags',
        'summary',
        'highlights',
        'art',
        'github_url',
        'live_url',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'tags' => 'array',
            'highlights' => 'array',
            'sort_order' => 'integer',
        ];
    }

    public function toApiArray(int $index = 0): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'num' => str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT),
            'title' => $this->title,
            'year' => $this->year,
            'tags' => array_values($this->tags ?? []),
            'summary' => $this->summary,
            'highlights' => array_values($this->highlights ?? []),
            'art' => $this->art,
            'githubUrl' => $this->github_url ?? '',
            'liveUrl' => $this->live_url ?? '',
            'sortOrder' => $this->sort_order,
        ];
    }
}
