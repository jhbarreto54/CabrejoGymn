<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Entrenador extends Model
{
    protected $table = 'entrenadores';
    protected $fillable = ['usuario_id', 'nombre', 'apellido', 'especialidad', 'telefono', 'email'];

    public function usuario()
    {
        return $this->belongsTo(Usuario::class, 'usuario_id');
    }

    public function clases()
    {
        return $this->hasMany(Clase::class);
    }
}
