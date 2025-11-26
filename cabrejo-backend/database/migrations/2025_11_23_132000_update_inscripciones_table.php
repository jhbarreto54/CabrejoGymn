<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Agregar columna usuario_id y fecha_inscripcion
        Schema::table('inscripciones', function (Blueprint $table) {
            $table->foreignId('usuario_id')->nullable()->constrained('usuarios')->onDelete('cascade')->after('user_id');
            $table->date('fecha_inscripcion')->nullable()->after('clase_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('inscripciones', function (Blueprint $table) {
            $table->dropForeignIdFor('usuario_id');
            $table->dropColumn('usuario_id');
            $table->dropColumn('fecha_inscripcion');
        });
    }
};
