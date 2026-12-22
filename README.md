# Rezervasyon servisi: iade modülü (görev)

Kampanyalı biletlerde (KMP-6DEA gibi) iade bedeli uçuşa kalan süreye göre kademeli olmalı:

| Uçuşa kalan | İade |
|---|---|
| 7 gün ve üstü | %80 |
| 72 saat – 7 gün | %50 |
| 72 saatten az | %0 (yalnız vergiler) |

Kalkış saatleri havalimanının yerel saatindedir (Türkiye için UTC+3).

    npm test

## API ve arayüz

    npm ci
    npm run dev

Arayüz: http://localhost:5173, API: http://localhost:5030 (geçici anahtarı `npm run dev` üretir).

API'yi tek başına çalıştırmak için en az 32 karakterlik bir anahtar gerekir:

    export API_TOKEN="$(node -p 'crypto.randomUUID()')"
    npm run api

`GET /v1/refund-options` formun seçeneklerini ve başlangıç değerlerini verir. `POST /v1/refund-preview` iade tutarını hesaplar, kayıt oluşturmaz. Aynı `API_TOKEN` tanımlı bir terminalde:

    curl -s localhost:5030/v1/refund-preview -H "authorization: Bearer $API_TOKEN" -H 'content-type: application/json' -d '{"fareType":"promotional","fare":1000,"tax":200,"currency":"TRY","departureLocal":"2027-03-10T10:00","departureTimeZone":"Europe/Istanbul"}'

Bütün kontroller: `npm run check`

| Ayar | Varsayılan |
|---|---|
| `API_TOKEN` | Yok, zorunlu |
| `RATE_LIMIT_PER_MINUTE` | 60 |
| `PORT`, `HOST` | 5030, 127.0.0.1 |
