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
            $table->foreignId('session_id')->constrained()->onDelete('cascade');
            $table->foreignId('evaluateur_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('evalue_id')->constrained('users')->onDelete('cascade');
            $table->integer('note_globale')->check('note_globale >= 1 AND note_globale <= 5');
            $table->integer('note_pedagogie')->nullable()->check('note_pedagogie >= 1 AND note_pedagogie <= 5');
            $table->integer('note_ponctualite')->nullable()->check('note_ponctualite >= 1 AND note_ponctualite <= 5');
            $table->integer('note_clarte')->nullable()->check('note_clarte >= 1 AND note_clarte <= 5');
            $table->integer('note_patience')->nullable()->check('note_patience >= 1 AND note_patience <= 5');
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