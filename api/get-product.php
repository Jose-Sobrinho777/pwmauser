<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$response = [
    'success' => false,
    'product' => null,
    'error' => null
];

try {
    // Get product ID from query string
    $productId = isset($_GET['id']) ? trim($_GET['id']) : '';
    
    if (empty($productId)) {
        throw new Exception('Product ID is required');
    }
    
    // Load products from JSON data file
    $jsonFile = __DIR__ . '/../templates/data/index.json';
    
    if (!file_exists($jsonFile)) {
        throw new Exception('Data file not found');
    }
    
    $jsonContent = file_get_contents($jsonFile);
    $data = json_decode($jsonContent, true);
    
    // Search for product in different sections
    $product = null;
    $allProducts = [];
    
    // Collect products from different sections
    if (isset($data['productsSection']['products'])) {
        $allProducts = array_merge($allProducts, $data['productsSection']['products']);
    }
    if (isset($data['dealsSection']['products'])) {
        $allProducts = array_merge($allProducts, $data['dealsSection']['products']);
    }
    if (isset($data['chargersSection']['products'])) {
        $allProducts = array_merge($allProducts, $data['chargersSection']['products']);
    }
    
    // Also check produtoslista.json
    $listaFile = __DIR__ . '/../templates/data/produtoslista.json';
    if (file_exists($listaFile)) {
        $listaContent = file_get_contents($listaFile);
        $listaData = json_decode($listaContent, true);
        
        if (isset($listaData['products'])) {
            $allProducts = array_merge($allProducts, $listaData['products']);
        }
        if (isset($listaData['bestSellers'])) {
            $allProducts = array_merge($allProducts, $listaData['bestSellers']);
        }
    }
    
    // Find product by ID
    foreach ($allProducts as $p) {
        if (isset($p['id']) && $p['id'] === $productId) {
            $product = $p;
            break;
        }
    }
    
    if (!$product) {
        throw new Exception('Product not found');
    }
    
    // Enhance product data with default values
    $enhancedProduct = [
        'id' => $product['id'] ?? $productId,
        'name' => $product['name'] ?? 'Produto',
        'brand' => $product['brand'] ?? 'Mauser',
        'category' => $product['category'] ?? 'Geral',
        'categoryUrl' => $product['categoryUrl'] ?? 'produtoslista.html',
        'sku' => $product['sku'] ?? strtoupper(substr(md5($productId), 0, 10)),
        'price' => $product['price'] ?? '0€',
        'originalPrice' => $product['originalPrice'] ?? null,
        'discount' => $product['discount'] ?? null,
        'rating' => $product['rating'] ?? 4.0,
        'reviewCount' => $product['reviewCount'] ?? 0,
        'stock' => $product['stock'] ?? 'Em stock',
        'stockCount' => $product['stockCount'] ?? null,
        'description' => $product['description'] ?? $product['name'],
        'shortDescription' => $product['shortDescription'] ?? substr($product['description'] ?? $product['name'], 0, 150),
        'mainImage' => $product['image'] ?? $product['mainImage'] ?? '',
        'images' => $product['images'] ?? [],
        'features' => $product['features'] ?? [],
        'specifications' => $product['specifications'] ?? [],
        'variants' => $product['variants'] ?? [],
        'shipping' => $product['shipping'] ?? [
            'free' => true,
            'estimatedDelivery' => '2-3 dias úteis'
        ],
        'warranty' => $product['warranty'] ?? '2 anos de garantia',
        'returnPolicy' => $product['returnPolicy'] ?? '30 dias para devolução',
        'breadcrumb' => [
            ['name' => 'Início', 'url' => 'index.html'],
            ['name' => 'Produtos', 'url' => 'produtoslista.html'],
            ['name' => $product['category'] ?? 'Geral', 'url' => 'produtoslista.html'],
            ['name' => $product['name'] ?? 'Produto', 'url' => '', 'active' => true]
        ]
    ];
    
    $response['product'] = $enhancedProduct;
    $response['success'] = true;
    
} catch (Throwable $e) {
    http_response_code(404);
    $response['error'] = $e->getMessage();
}

echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
