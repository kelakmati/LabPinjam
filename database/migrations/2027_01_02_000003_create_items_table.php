<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->foreignId('laboratory_id')->constrained()->restrictOnDelete();
            $table->string('item_code', 30)->unique();
            $table->string('name', 150);
            $table->text('description')->nullable();
            $table->unsignedInteger('total_stock');
            $table->unsignedInteger('available_stock');
            $table->enum('condition', ['baik', 'rusak_ringan', 'maintenance'])->default('baik');
            $table->softDeletes();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('items');
    }
};
