<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EntrenadorResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'especialidad' => $this->especialidad, // Assuming 'especialidad' is a field
            // Add other relevant fields for Entrenador
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
