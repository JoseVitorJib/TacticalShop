<?php
/**
 * TACTICAL SHOP — API: Importar produto por link de afiliado
 * POST /api/fetch-product.php  { "url": "https://..." }
 */
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Método não permitido. Use POST.']);
    exit;
}

require_once __DIR__ . '/ProductImporter.php';

try {
    $input = json_decode(file_get_contents('php://input'), true);
    $url = trim($input['url'] ?? $_POST['url'] ?? '');

    if ($url === '') {
        throw new InvalidArgumentException('Informe o link de afiliado do produto.');
    }

    $importer = new ProductImporter();
    $result = $importer->importFromUrl($url);

    if (empty($result['name'])) {
        throw new RuntimeException('Não foi possível extrair o nome do produto. Preencha manualmente ou tente outro link.');
    }

    echo json_encode($result, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

} catch (InvalidArgumentException $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    http_response_code(502);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'hint'  => 'Alguns marketplaces bloqueiam importação automática. Tente o link direto do produto (não encurtado) ou preencha manualmente.'
    ], JSON_UNESCAPED_UNICODE);
}
