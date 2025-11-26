<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Asistencia extends Model
{
    protected $table = 'asistencias';
    protected $fillable = ['inscripcion_id', 'presente', 'notas'];

    protected $casts = [
        'presente' => 'boolean',
    ];

    public function inscripcion()
    {
        return $this->belongsTo(Inscripcion::class);
    }

    public function usuario()
    {
        return $this->belongsTo(Usuario::class);
    }

    public function clase()
    {
        return $this->belongsTo(Clase::class);
    }
}
