<?php
/**
 * TACTICAL SHOP — Importador de produtos via link de afiliado
 */
class ProductImporter
{
    private const TIMEOUT = 20;
    private const MAX_BYTES = 2_000_000;
    private const SOCIAL_USER_AGENT = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';

    private const MARKETPLACE_MAP = [
        'amazon'       => ['amazon.com', 'amazon.com.br', 'amzn.to', 'amzn.com'],
        'mercadolivre' => ['mercadolivre.com', 'mercadolibre.com', 'ml.com.br'],
        'shopee'       => ['shopee.com', 'shope.ee', 's.shopee.com'],
        'aliexpress'   => ['aliexpress.com', 'aliexpress.us'],
        'magalu'       => ['magazineluiza.com', 'magalu.com'],
        'americanas'   => ['americanas.com'],
        'casasbahia'   => ['casasbahia.com'],
        'kabum'        => ['kabum.com.br'],
        'pichau'       => ['pichau.com.br'],
        'terabyte'     => ['terabyteshop.com.br'],
    ];

    public function importFromUrl(string $url): array
    {
        $sourceUrl = $this->normalizeUrl($url);
        $this->validateUrl($sourceUrl);

        $fetch = $this->fetchHtml($sourceUrl);
        $html = $fetch['html'];
        $finalUrl = $fetch['final_url'];
        $marketplace = $this->detectMarketplace($finalUrl, $html);

        $data = array_merge(
            $this->parseOpenGraph($html),
            $this->parseJsonLd($html),
            $this->parseMarketplaceSpecific($html, $marketplace, $finalUrl)
        );

        if ($marketplace === 'shopee' && $this->isInvalidShopeeName($data['name'] ?? '')) {
            $socialFetch = $this->fetchHtml($finalUrl, self::SOCIAL_USER_AGENT);
            $html = $socialFetch['html'];
            $finalUrl = $socialFetch['final_url'];
            $socialData = array_merge(
                $this->parseOpenGraph($html),
                $this->parseJsonLd($html),
                $this->parseMarketplaceSpecific($html, 'shopee', $finalUrl)
            );
            if (!$this->isInvalidShopeeName($socialData['name'] ?? '')) {
                $data = array_merge($data, $socialData);
            }
        }

        if ($marketplace === 'shopee' && $this->isInvalidShopeeName($data['name'] ?? '')) {
            $data = array_merge($this->parseShopeeFromUrl($finalUrl), $data);
        }

        $price = $this->parsePrice($data['price'] ?? null, $html);
        $oldPrice = $this->parsePrice($data['oldPrice'] ?? null, $html);

        if (!empty($data['name'])) {
            $data['name'] = $this->cleanShopeeTitle($data['name']);
        }

        return [
            'success'     => true,
            'source'      => $sourceUrl,
            'marketplace' => $marketplace,
            'name'        => $this->cleanText($data['name'] ?? ''),
            'description' => $this->cleanText($data['description'] ?? ''),
            'image'       => $data['image'] ?? '',
            'brand'       => $this->cleanText($data['brand'] ?? ''),
            'price'       => $price,
            'oldPrice'    => $oldPrice,
            'rating'      => isset($data['rating']) ? (float) $data['rating'] : null,
            'reviews'     => isset($data['reviews']) ? (int) $data['reviews'] : null,
            'link'        => $finalUrl,
        ];
    }

    private function normalizeUrl(string $url): string
    {
        $url = trim($url);
        if (!preg_match('#^https?://#i', $url)) {
            $url = 'https://' . $url;
        }
        return $url;
    }

    private function validateUrl(string $url): void
    {
        if (!filter_var($url, FILTER_VALIDATE_URL)) {
            throw new InvalidArgumentException('URL inválida.');
        }

        $host = strtolower(parse_url($url, PHP_URL_HOST) ?? '');
        if (!$host || $host === 'localhost' || str_ends_with($host, '.local')) {
            throw new InvalidArgumentException('URL não permitida.');
        }
    }

    private function fetchHtml(string $url, ?string $userAgent = null): array
    {
        if (!function_exists('curl_init')) {
            throw new RuntimeException('cURL não está habilitado no PHP. Ative no XAMPP.');
        }

        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS      => 8,
            CURLOPT_TIMEOUT        => self::TIMEOUT,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_ENCODING       => '',
            CURLOPT_HTTPHEADER       => [
                'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language: pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
                'Cache-Control: no-cache',
            ],
            CURLOPT_USERAGENT => $userAgent ?: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        ]);

        $html = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $finalUrl = (string) (curl_getinfo($ch, CURLINFO_EFFECTIVE_URL) ?: $url);
        $error = curl_error($ch);
        curl_close($ch);

        if ($html === false || $code >= 400) {
            throw new RuntimeException("Não foi possível acessar o link (HTTP {$code}). {$error}");
        }

        if (strlen($html) > self::MAX_BYTES) {
            $html = substr($html, 0, self::MAX_BYTES);
        }

        return [
            'html'      => $html,
            'final_url' => $finalUrl,
        ];
    }

    private function detectMarketplace(string $url, string $html): string
    {
        $haystack = strtolower($url . ' ' . $html);

        foreach (self::MARKETPLACE_MAP as $id => $domains) {
            foreach ($domains as $domain) {
                if (str_contains($haystack, $domain)) {
                    return $id;
                }
            }
        }

        return 'unknown';
    }

    private function parseOpenGraph(string $html): array
    {
        $data = [];

        $data['name'] = $this->metaContent($html, 'og:title')
            ?: $this->metaContent($html, 'twitter:title')
            ?: $this->titleTag($html);

        $data['description'] = $this->metaContent($html, 'og:description')
            ?: $this->metaContent($html, 'description');

        $data['image'] = $this->metaContent($html, 'og:image')
            ?: $this->metaContent($html, 'twitter:image');

        $data['price'] = $this->metaContent($html, 'product:price:amount')
            ?: $this->metaContent($html, 'og:price:amount');

        $data['brand'] = $this->metaContent($html, 'product:brand')
            ?: $this->metaContent($html, 'og:brand');

        return array_filter($data, fn($v) => $v !== null && $v !== '');
    }

    private function parseJsonLd(string $html): array
    {
        $data = [];

        if (!preg_match_all('#<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>#is', $html, $matches)) {
            return $data;
        }

        foreach ($matches[1] as $json) {
            $decoded = json_decode(html_entity_decode(trim($json)), true);
            if (!$decoded) continue;

            $items = isset($decoded['@graph']) ? $decoded['@graph'] : [$decoded];

            foreach ($items as $item) {
                if (!is_array($item)) continue;

                $type = $item['@type'] ?? '';
                $types = is_array($type) ? $type : [$type];

                if (!array_intersect($types, ['Product', 'IndividualProduct'])) {
                    continue;
                }

                $data['name'] = $data['name'] ?? ($item['name'] ?? null);
                $data['description'] = $data['description'] ?? ($item['description'] ?? null);
                $data['brand'] = $data['brand'] ?? ($item['brand']['name'] ?? $item['brand'] ?? null);
                $data['image'] = $data['image'] ?? $this->firstImage($item['image'] ?? null);

                if (isset($item['aggregateRating'])) {
                    $data['rating'] = $item['aggregateRating']['ratingValue'] ?? null;
                    $data['reviews'] = $item['aggregateRating']['reviewCount'] ?? $item['aggregateRating']['ratingCount'] ?? null;
                }

                if (isset($item['offers'])) {
                    $offers = $item['offers'];
                    if (isset($offers['@type'])) $offers = [$offers];

                    foreach ($offers as $offer) {
                        if (!is_array($offer)) continue;
                        $data['price'] = $data['price'] ?? ($offer['price'] ?? $offer['lowPrice'] ?? null);
                        $data['oldPrice'] = $data['oldPrice'] ?? ($offer['highPrice'] ?? null);
                    }
                }
            }
        }

        return array_filter($data, fn($v) => $v !== null && $v !== '');
    }

    private function parseMarketplaceSpecific(string $html, string $marketplace, string $url): array
    {
        $data = [];

        switch ($marketplace) {
            case 'mercadolivre':
                $data = array_merge($data, $this->parseMercadoLivre($html));
                break;
            case 'amazon':
                $data = array_merge($data, $this->parseAmazon($html));
                break;
            case 'shopee':
                $data = array_merge($data, $this->parseShopee($html));
                break;
            case 'magalu':
                $data = array_merge($data, $this->parseMagalu($html));
                break;
        }

        if (empty($data['price'])) {
            $data['price'] = $this->extractPriceFromHtml($html);
        }

        return array_filter($data, fn($v) => $v !== null && $v !== '');
    }

    private function parseMercadoLivre(string $html): array
    {
        $data = [];

        if (preg_match('/"price":\s*(\d+(?:\.\d+)?)/', $html, $m)) {
            $data['price'] = $m[1];
        }
        if (preg_match('/"original_price":\s*(\d+(?:\.\d+)?)/', $html, $m)) {
            $data['oldPrice'] = $m[1];
        }
        if (preg_match('/"brand_id":[^,]+,"brand":"([^"]+)"/', $html, $m)) {
            $data['brand'] = $m[1];
        }
        if (preg_match('/"reviews":\s*\{[^}]*"total":\s*(\d+)/', $html, $m)) {
            $data['reviews'] = (int) $m[1];
        }
        if (preg_match('/"rating":\s*(\d+(?:\.\d+)?)/', $html, $m)) {
            $data['rating'] = (float) $m[1];
        }

        return $data;
    }

    private function parseAmazon(string $html): array
    {
        $data = [];

        if (preg_match('/"priceAmount":\s*(\d+(?:\.\d+)?)/', $html, $m)) {
            $data['price'] = $m[1];
        }
        if (preg_match('/id="productTitle"[^>]*>\s*([^<]+)/i', $html, $m)) {
            $data['name'] = trim(html_entity_decode($m[1]));
        }
        if (preg_match('/"bylineInfo"[^>]*>\s*(?:Marca:\s*)?([^<]+)/i', $html, $m)) {
            $data['brand'] = trim(strip_tags($m[1]));
        }

        return $data;
    }

    private function parseShopee(string $html): array
    {
        $data = [];

        if (preg_match('/"price":\s*(\d+)/', $html, $m)) {
            $data['price'] = ((float) $m[1]) / 100000;
        }
        if (preg_match('/"price_before_discount":\s*(\d+)/', $html, $m)) {
            $data['oldPrice'] = ((float) $m[1]) / 100000;
        }
        if (preg_match('/"item_rating":\s*\{[^}]*"rating_star":\s*([\d.]+)/', $html, $m)) {
            $data['rating'] = (float) $m[1];
        }
        if (preg_match('/"cmt_count":\s*(\d+)/', $html, $m)) {
            $data['reviews'] = (int) $m[1];
        }

        if (!empty($data['image']) && str_contains($data['image'], 'promo-dim')) {
            unset($data['image']);
        }
        if (empty($data['image']) && preg_match('#href="(https://down-[a-z]+\.img\.susercontent\.com/file/[^"@]+)#i', $html, $m)) {
            $data['image'] = html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
        }

        return $data;
    }

    private function parseShopeeFromUrl(string $url): array
    {
        $data = [];
        $path = parse_url($url, PHP_URL_PATH) ?? '';

        if (preg_match('#/([^/]+?)-i\.(\d+)\.(\d+)#i', $path, $m)) {
            $data['name'] = $this->slugToTitle(rawurldecode($m[1]));
        } elseif (preg_match('#/product/(\d+)/(\d+)#i', $path, $m)) {
            $data['shop_id'] = $m[1];
            $data['item_id'] = $m[2];
        }

        return array_filter($data, fn($v) => $v !== null && $v !== '');
    }

    private function slugToTitle(string $slug): string
    {
        $title = str_replace(['-', '_'], ' ', $slug);
        $title = preg_replace('/\s+/', ' ', $title);
        return trim($title);
    }

    private function cleanShopeeTitle(string $title): string
    {
        $title = preg_replace('/\s*\|\s*Shopee.*$/iu', '', $title);
        return trim($title);
    }

    private function isInvalidShopeeName(string $name): bool
    {
        $name = trim($name);
        if ($name === '') {
            return true;
        }
        if (str_contains($name, '__') || str_contains($name, 'webpack')) {
            return true;
        }
        if (preg_match('/^shopee/i', $name) && strlen($name) < 20) {
            return true;
        }
        return false;
    }

    private function parseMagalu(string $html): array
    {
        $data = [];

        if (preg_match('/"price":\s*"([\d.]+)"/', $html, $m)) {
            $data['price'] = $m[1];
        }
        if (preg_match('/"listPrice":\s*"([\d.]+)"/', $html, $m)) {
            $data['oldPrice'] = $m[1];
        }

        return $data;
    }

    private function extractPriceFromHtml(string $html): ?string
    {
        if (preg_match('/R\$\s*([\d]{1,3}(?:\.[\d]{3})*,[\d]{2})/u', $html, $m)) {
            return $this->parsePrice($m[1]);
        }
        if (preg_match('/"current_price"\s*:\s*([\d.]+)/', $html, $m)) {
            return $m[1];
        }
        return null;
    }

    private function metaContent(string $html, string $property): ?string
    {
        $patterns = [
            '#<meta[^>]+(?:property|name)=["\']' . preg_quote($property, '#') . '["\'][^>]+content=["\']([^"\']+)#i',
            '#<meta[^>]+content=["\']([^"\']+)["\'][^>]+(?:property|name)=["\']' . preg_quote($property, '#') . '["\']#i',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $html, $m)) {
                return html_entity_decode(trim($m[1]), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            }
        }

        return null;
    }

    private function titleTag(string $html): ?string
    {
        if (preg_match('/<title[^>]*>([^<]+)<\/title>/i', $html, $m)) {
            $title = html_entity_decode(trim($m[1]), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            return preg_replace('/\s*[\|\-–].*$/', '', $title);
        }
        return null;
    }

    private function firstImage($image): ?string
    {
        if (is_string($image)) return $image;
        if (is_array($image)) {
            if (isset($image['url'])) return $image['url'];
            if (isset($image[0])) return is_string($image[0]) ? $image[0] : ($image[0]['url'] ?? null);
        }
        return null;
    }

    private function parsePrice($value, ?string $html = null): ?float
    {
        if ($value === null || $value === '') {
            return null;
        }

        if (is_numeric($value)) {
            return round((float) $value, 2);
        }

        $str = (string) $value;
        $str = preg_replace('/[^\d,.]/', '', $str);

        if (str_contains($str, ',') && str_contains($str, '.')) {
            $str = str_replace('.', '', $str);
            $str = str_replace(',', '.', $str);
        } elseif (str_contains($str, ',')) {
            $str = str_replace(',', '.', $str);
        }

        return is_numeric($str) ? round((float) $str, 2) : null;
    }

    private function cleanText(string $text): string
    {
        $text = html_entity_decode(strip_tags($text), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = preg_replace('/\s+/', ' ', $text);
        return trim($text);
    }
}
