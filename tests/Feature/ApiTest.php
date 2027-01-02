<?php

namespace Tests\Feature;

use App\Models\Item;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    private function actingAsEmail(string $email): User
    {
        return Sanctum::actingAs(User::where('email', $email)->firstOrFail());
    }

    private function loanPayload(array $items): array
    {
        return ['borrow_date' => today()->toDateString(), 'due_date' => today()->addDay()->toDateString(), 'purpose' => 'Tes', 'items' => $items];
    }

    public function test_register_login_and_logout(): void
    {
        $token = $this->postJson('/api/auth/register', [
            'name' => 'Baru', 'email' => 'baru@mahasiswa.test', 'password' => 'password123',
            'password_confirmation' => 'password123', 'role' => 'admin',
        ])->assertCreated()->assertJsonPath('data.user.role', 'mahasiswa')->json('data.token');

        $this->withToken($token)->getJson('/api/auth/me')->assertOk();
        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();
        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->postJson('/api/auth/login', ['email' => 'baru@mahasiswa.test', 'password' => 'salah'])->assertUnauthorized();
    }

    public function test_error_format_and_authorization(): void
    {
        $this->get('/api/items')->assertUnauthorized()->assertJsonPath('success', false);

        $this->actingAsEmail('budi@mahasiswa.test');
        $this->postJson('/api/categories', ['name' => 'X'])->assertForbidden();
        $this->getJson('/api/items/999')->assertNotFound()->assertJsonPath('success', false);

        $sitiLoan = Loan::where('status', 'pending')->first();
        $this->getJson("/api/loans/{$sitiLoan->id}")->assertForbidden();
        $this->patchJson("/api/loans/{$sitiLoan->id}/approve")->assertForbidden();
        $this->getJson('/api/loans')->assertJsonPath('meta.total', 1);
    }

    public function test_loan_validation(): void
    {
        $this->actingAsEmail('budi@mahasiswa.test');
        $maintenance = Item::where('condition', 'maintenance')->value('id');
        $hdmi = Item::where('item_code', 'ALT-002')->value('id');

        foreach ([
            [['item_id' => $hdmi, 'quantity' => -5]],
            [['item_id' => $hdmi, 'quantity' => 0]],
            [['item_id' => $hdmi, 'quantity' => 999]],
            [['item_id' => $maintenance, 'quantity' => 1]],
            [['item_id' => $hdmi, 'quantity' => 1], ['item_id' => $hdmi, 'quantity' => 1]],
        ] as $items) {
            $this->postJson('/api/loans', $this->loanPayload($items))->assertUnprocessable()->assertJsonValidationErrors('items');
        }

        $this->assertDatabaseCount('loans', 3);
    }

    public function test_approve_and_return_move_stock_once(): void
    {
        $this->actingAsEmail('budi@mahasiswa.test');
        $item = Item::where('item_code', 'ALT-003')->firstOrFail();
        $id = $this->postJson('/api/loans', $this->loanPayload([['item_id' => $item->id, 'quantity' => 4]]))
            ->assertCreated()->json('data.id');

        $this->actingAsEmail('admin@labpinjam.test');
        $this->patchJson("/api/loans/{$id}/approve")->assertOk();
        $this->patchJson("/api/loans/{$id}/approve")->assertUnprocessable();
        $this->assertSame(6, $item->refresh()->available_stock);

        $this->deleteJson("/api/loans/{$id}")->assertUnprocessable();
        $this->deleteJson("/api/items/{$item->id}")->assertUnprocessable();
        $this->putJson("/api/items/{$item->id}", [...$item->toArray(), 'available_stock' => 10])->assertUnprocessable();

        $return = ['return_date' => today()->toDateString()];
        $this->patchJson("/api/loans/{$id}/return", $return)->assertOk();
        $this->patchJson("/api/loans/{$id}/return", $return)->assertUnprocessable();
        $this->assertSame(10, $item->refresh()->available_stock);

        // Soft delete: riwayat peminjaman tetap menampilkan alatnya.
        $this->deleteJson("/api/items/{$item->id}")->assertOk();
        $this->getJson("/api/loans/{$id}")->assertJsonPath('data.items.0.item.item_code', 'ALT-003');
        $this->deleteJson("/api/categories/{$item->category_id}")->assertUnprocessable();
    }

    public function test_lists_search_filter_paginate_and_dashboard(): void
    {
        $this->actingAsEmail('admin@labpinjam.test');

        $this->getJson('/api/items?per_page=3&page=2')->assertJsonCount(3, 'data')->assertJsonPath('meta.last_page', 4);
        $this->getJson('/api/items?search=kabel&available_only=1')->assertOk();
        $this->getJson('/api/categories?all=1')->assertJsonCount(5, 'data')->assertJsonMissingPath('meta');
        $this->getJson('/api/laboratories?search=jaringan')->assertJsonCount(1, 'data');
        $this->getJson('/api/loans?status=pending&search=siti')->assertJsonCount(1, 'data');
        $this->getJson('/api/dashboard')->assertJsonPath('data.summary.total_items', 10);
    }
}
