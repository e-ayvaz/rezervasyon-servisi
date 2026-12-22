# Rezervasyon servisi: iade modülü (görev)

Kampanyalı biletlerde (KMP-6DEA gibi) iade bedeli uçuşa kalan süreye göre kademeli olmalı:

| Uçuşa kalan | İade |
|---|---|
| 7 gün ve üstü | %80 |
| 72 saat – 7 gün | %50 |
| 72 saatten az | %0 (yalnız vergiler) |

Kalkış saatleri havalimanının yerel saatindedir (Türkiye için UTC+3).

## Çalıştırma

Gereken: Node 26 (25 ile de denendi). Anahtar veya başka bir ayar gerekmez.

    npm ci
    npm run dev

Ekran: http://localhost:5173, API: http://localhost:5030. Kapatmak için `Ctrl+C`.

Ayrı ayrı çalıştırmak için (Windows'ta bu yol kullanılır) iki terminal açın:

    npm run api
    npm run web

İade kuralının testleri kurulum istemez: `npm test`. Bütün kontroller: `npm run check`.

### API'yi doğrudan denemek

API her istekte anahtar ister. Yerelde anahtarı servis kendisi üretir ve git'e girmeyen `.env.api-token` dosyasına yazar; ekran da oradan okur. API çalışırken:

    curl -s localhost:5030/v1/refund-preview -H "authorization: Bearer $(cat .env.api-token)" -H 'content-type: application/json' -d '{"fareType":"promotional","fare":1000,"tax":200,"currency":"TRY","departureLocal":"2027-03-10T10:00","departureTimeZone":"Europe/Istanbul"}'

`GET /v1/refund-options` formun seçeneklerini verir. `POST /v1/refund-preview` iade tutarını hesaplar, kayıt oluşturmaz.

### Sorun çıkarsa

| Belirti | Çözüm |
|---|---|
| "Hesaplama servisine ulaşılamadı" | API çalışmıyor. `npm run api` ile başlatın |
| "İade servisini kullanma yetkisi yok" | Eski bir API açık kalmış. Kapatıp yeniden başlatın |
| `EADDRINUSE` veya "Port 5173 is already in use" | Port dolu. O portu kullanan programı kapatın |

### Ayarlar

| Ayar | Varsayılan |
|---|---|
| `API_TOKEN` | Yerelde kendiliğinden üretilir; canlıda (`npm start`) zorunlu, en az 32 karakter |
| `RATE_LIMIT_PER_MINUTE` | 60 |
| `PORT`, `HOST` | 5030, 127.0.0.1 |
