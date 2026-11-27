<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('rooms', function (Blueprint $table) {
            $table->decimal('local_price', 10, 2)->nullable()->after('beds');
            $table->decimal('foreign_price', 10, 2)->nullable()->after('local_price');
        });

        // نسخ السعر القديم إلى كلا الحقلين كبداية دون فقدان أي بيانات
        if (Schema::hasColumn('rooms', 'price')) {
            DB::table('rooms')->update([
                'local_price'   => DB::raw('price'),
                'foreign_price' => DB::raw('price'),
            ]);

            Schema::table('rooms', function (Blueprint $table) {
                $table->dropColumn('price');
            });
        }
    }

    public function down(): void
    {
        Schema::table('rooms', function (Blueprint $table) {
            $table->decimal('price', 10, 2)->nullable()->after('beds');
        });

        DB::table('rooms')->update([
            'price' => DB::raw('COALESCE(foreign_price, local_price, 0)'),
        ]);

        Schema::table('rooms', function (Blueprint $table) {
            $table->dropColumn(['local_price', 'foreign_price']);
        });
    }
};