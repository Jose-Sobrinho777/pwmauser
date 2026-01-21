<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *'); // same-origin in production is fine; keep simple here

$response = [
  'success' => false,
  'products' => [],
  'error' => null
];

try {
  // Load products from JSON data file
  $jsonFile = __DIR__ . '/../templates/data/index.json';
  
  if (!file_exists($jsonFile)) {
    throw new Exception('Data file not found');
  }
  
  $jsonContent = file_get_contents($jsonFile);
  $data = json_decode($jsonContent, true);
  
  if (!isset($data['productsSection']['products']) || !is_array($data['productsSection']['products'])) {
    throw new Exception('Products not found in data file');
  }
  
  // Map products from JSON to API response format
  $response['products'] = array_map(function($product) {
    return [
      'id' => $product['id'] ?? '',
      'name' => $product['name'] ?? '',
      'price' => $product['price'] ?? '',
      'image' => $product['image'] ?? '/assets/images/products/placeholder.jpg',
      'stock' => $product['stock'] ?? '',
      'badge' => $product['badge'] ?? '',
      'hasVariants' => $product['hasVariants'] ?? false,
      'variants' => $product['variants'] ?? [],
      'categories' => $product['categories'] ?? []
    ];
  }, $data['productsSection']['products']);
  
  $response['success'] = true;
} catch (Throwable $e) {
  http_response_code(500);
  $response['error'] = $e->getMessage();
}

echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
