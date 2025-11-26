<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InvitationCode extends Model
{
    protected $table = 'invitation_codes';
    
    protected $fillable = [
        'code',
        'rol',
        'valid_until',
        'used_at',
        'used_by',
    ];

    protected $casts = [
        'valid_until' => 'datetime',
        'used_at' => 'datetime',
    ];

    public function usedBy()
    {
        return $this->belongsTo(Usuario::class, 'used_by');
    }

    // Verificar si el código es válido
    public function isValid()
    {
        return $this->used_at === null && 
               ($this->valid_until === null || $this->valid_until->isFuture());
    }
}
