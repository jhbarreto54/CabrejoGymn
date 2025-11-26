<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    protected $table = 'planes';
    protected $fillable = ['nombre', 'descripcion', 'precio', 'duracion_meses'];

    public function membresias()
    {
        return $this->hasMany(Membresia::class);
    }
}
