<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Venta extends Model
{
    protected $table = 'ventas';
    protected $fillable = ['socio_id', 'fecha', 'total'];

    public function socio()
    {
        return $this->belongsTo(Usuario::class, 'socio_id');
    }

    public function detalles()
    {
        return $this->hasMany(DetalleVenta::class);
    }
}
