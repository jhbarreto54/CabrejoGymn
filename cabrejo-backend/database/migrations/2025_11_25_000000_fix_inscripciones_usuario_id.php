<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('inscripciones', function (Blueprint $table) {
            // Copiar datos de user_id a usuario_id si es necesario
            DB::statement('UPDATE inscripciones SET usuario_id = user_id WHERE usuario_id IS NULL AND user_id IS NOT NULL');
            
            // Remover la columna user_id de forma segura
            if (Schema::hasColumn('inscripciones', 'user_id')) {
                try {
                    $table->dropForeign(['user_id']);
                } catch (\Exception $e) {
                    // Si la foreign key no existe, continuar
                }
                $table->dropColumn('user_id');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('inscripciones', function (Blueprint $table) {
            // Restaurar la columna user_id
            if (!Schema::hasColumn('inscripciones', 'user_id')) {
                $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('cascade')->after('id');
            }
        });
    }
};
