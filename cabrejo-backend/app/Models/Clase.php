<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Clase extends Model
{
    protected $table = 'clases';
    protected $fillable = [
        'nombre', 
        'descripcion', 
        'horario', 
        'capacidad',
        'entrenador_id'
    ];

    public function entrenador()
    {
        return $this->belongsTo(Entrenador::class);
    }

    public function inscripciones()
    {
        return $this->hasMany(Inscripcion::class);
    }
}
