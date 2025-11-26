<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pago extends Model
{
    protected $table = 'pagos';
    protected $fillable = ['socio_id', 'membresia_id', 'monto', 'fecha_pago', 'metodo_pago'];

    public function socio()
    {
        return $this->belongsTo(Usuario::class, 'socio_id');
    }

    public function membresia()
    {
        return $this->belongsTo(Membresia::class);
    }
}

