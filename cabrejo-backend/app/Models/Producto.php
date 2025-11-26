<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Producto extends Model
{
    protected $table = 'productos';
    protected $fillable = ['nombre', 'descripcion', 'precio', 'stock', 'imagen'];

    public function ventas()
    {
        return $this->hasMany(DetalleVenta::class, 'producto_id');
    }
}
