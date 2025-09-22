<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('evaluations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('session_id');
            //$table->foreign('session_id')->references('id')->on('sessions')->onDelete('cascade');
            $table->foreignId('evaluateur_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('evalue_id')->constrained('users')->onDelete('cascade');
            $table->integer('note_globale'); // Supprimez la contrainte CHECK
            $table->integer('note_pedagogie')->nullable(); // Supprimez la contrainte CHECK
            $table->integer('note_ponctualite')->nullable(); // Supprimez la contrainte CHECK
            $table->integer('note_clarte')->nullable(); // Supprimez la contrainte CHECK
            $table->integer('note_patience')->nullable(); // Supprimez la contrainte CHECK
            $table->text('commentaire');
            $table->boolean('recommande')->default(false);
            $table->json('points_forts')->nullable();
            $table->json('points_amelioration')->nullable();
            $table->boolean('visible_public')->default(true);
            $table->boolean('signale')->default(false);
            $table->text('motif_signalement')->nullable();
            $table->timestamps();

            $table->index(['evalue_id', 'visible_public']);

        });
    }

    public function down(): void
    {
        Schema::dropIfExists('evaluations');
    }
};
