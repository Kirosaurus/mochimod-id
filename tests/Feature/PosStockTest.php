<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->user = User::factory()->create();
});

test('pos page displays active products with out-of-stock items ordered last', function () {
    $category = Category::create(['name' => 'Mochi']);

    Product::create([
        'category_id' => $category->id,
        'name' => 'Alpha Habis',
        'stock' => 0,
        'price' => 12000,
        'is_active' => true,
    ]);

    Product::create([
        'category_id' => $category->id,
        'name' => 'Zebra Tersedia',
        'stock' => 5,
        'price' => 15000,
        'is_active' => true,
    ]);

    Product::create([
        'category_id' => $category->id,
        'name' => 'Beta Tersedia',
        'stock' => 15,
        'price' => 14000,
        'is_active' => true,
    ]);

    Product::create([
        'category_id' => $category->id,
        'name' => 'Charlie Habis',
        'stock' => 0,
        'price' => 13000,
        'is_active' => true,
    ]);

    Product::create([
        'category_id' => $category->id,
        'name' => 'Nonaktif Produk',
        'stock' => 10,
        'price' => 10000,
        'is_active' => false,
    ]);

    $this->actingAs($this->user)
        ->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('pos')
            ->has('products', 4)
            ->where('products.0.name', 'Beta Tersedia')
            ->where('products.1.name', 'Zebra Tersedia')
            ->where('products.2.name', 'Alpha Habis')
            ->where('products.3.name', 'Charlie Habis')
        );
});

test('checkout rejects products that are out of stock', function () {
    $category = Category::create(['name' => 'Mochi']);
    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Mochi Matcha',
        'stock' => 0,
        'price' => 14000,
        'is_active' => true,
    ]);

    $this->actingAs($this->user)
        ->post('/checkout/confirm', [
            'payment_method' => 'cash',
            'amount_paid' => 20000,
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
        ])
        ->assertSessionHasErrors('items');

    expect($product->fresh()->stock)->toBe(0);
    $this->assertDatabaseCount('transactions', 0);
});

test('checkout rejects quantity exceeding available stock', function () {
    $category = Category::create(['name' => 'Jus']);
    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Jus Mangga',
        'stock' => 2,
        'price' => 12000,
        'is_active' => true,
    ]);

    $this->actingAs($this->user)
        ->post('/checkout/confirm', [
            'payment_method' => 'qris',
            'items' => [
                ['product_id' => $product->id, 'quantity' => 3],
            ],
        ])
        ->assertSessionHasErrors('items');

    expect($product->fresh()->stock)->toBe(2);
    $this->assertDatabaseCount('transactions', 0);
});
