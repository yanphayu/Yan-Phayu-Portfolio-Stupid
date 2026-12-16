<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Skill extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'category',
        'glyph',
        'focus',
        'summary',
        'capabilities',
        'tools',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'capabilities' => 'array',
            'tools' => 'array',
            'sort_order' => 'integer',
        ];
    }

    public function toApiArray(int $index = 0): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'num' => str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT),
            'name' => $this->name,
            'category' => $this->category,
            'glyph' => $this->glyph,
            'focus' => $this->focus,
            'summary' => $this->summary,
            'capabilities' => array_values($this->capabilities ?? []),
            'tools' => array_values($this->tools ?? []),
            'sortOrder' => $this->sort_order,
        ];
    }
}
