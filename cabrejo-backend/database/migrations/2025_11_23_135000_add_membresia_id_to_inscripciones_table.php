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
        Schema::table('inscripciones', function (Blueprint $table) {
            // Agregar membresia_id si no existe
            if (!Schema::hasColumn('inscripciones', 'membresia_id')) {
                $table->foreignId('membresia_id')->nullable()->constrained('membresias')->onDelete('cascade');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('inscripciones', function (Blueprint $table) {
            if (Schema::hasColumn('inscripciones', 'membresia_id')) {
                $table->dropForeignIdFor('membresia_id');
                $table->dropColumn('membresia_id');
            }
        });
    }
};
