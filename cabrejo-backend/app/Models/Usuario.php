<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable; // Importante
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;

class Usuario extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table = 'usuarios';

    protected $fillable = [
        'nombre',
        'apellido',
        'email',
        'telefono',
        'direccion',
        'fecha_nacimiento',
        'password',
        'rol',

    ];

    protected $hidden = [
        'password',
    ];

    public function membresias()
    {
        return $this->hasMany(Membresia::class);
    }

    public function pagos()
    {
        return $this->hasMany(Pago::class);
    }

    public function asistencias()
    {
        return $this->hasMany(Asistencia::class);
    }

    public function ventas()
    {
        return $this->hasMany(Venta::class, 'socio_id');
    }
}
