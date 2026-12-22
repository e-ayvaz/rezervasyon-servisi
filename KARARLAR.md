# Kararlar

## Yaptıklarım

| Karar | Neden |
|---|---|
| Kampanyalı bilette kademeli iade: 7 gün ve üstü %80, 72 saat – 7 gün %50, daha azı %0 | README'deki kural |
| Tam 7 gün %80, tam 72 saat %50 sayılır | README "7 gün ve üstü" ve "72 saatten az" diyor; alt sınırlar kademeye dahil |
| Yüzde yalnız ücrete uygulanır, vergiler her kademede tam iade edilir | README son kademede "yalnız vergiler" diyor; vergiyi yüzdeden ayrı tuttuğunu varsaydım |
| Kalkış saati sabit UTC+3 ile okunur | Eski kod sunucunun saat dilimini kullanıyordu: aynı bilet UTC sunucuda 72, İstanbul'da 69 saat çıkıyordu. 1.000 TL ücret ve 200 TL vergide bu, 200 TL yerine 700 TL iade demekti |
| TK1980 testinin beklentisi 72'den 69'a düzeltildi | 02:30 yerel saat, önceki gün 23:30 UTC'dir. Eski beklenti hatayı doğru kabul ediyordu |
| Geçersiz kalkış saati kampanyalı bilette hata verir | Aksi halde kalan süre `NaN` olur ve yolcu sessizce %0 kademesine düşerdi |
| Kampanyalı iade kuruşa yuvarlanır, yarım kuruş yukarı | README söylemiyor; ödenebilir bir tutar için varsayım (SORULAR 5) |
| Kademeler ve UTC farkı `src/data/`, tip `src/types/`, süre hesabı `src/utils/` altında | Kural değişince tek dosya değişir. `src/iade.ts` giriş noktası olarak kaldı, mevcut import'lar bozulmadı |
| `npm test` komutu dosya deseniyle çalışır | `--test test/` Node 25'te `MODULE_NOT_FOUND` veriyordu |

## Bilerek yapmadıklarım

| Yapmadığım | Neden |
|---|---|
| Tam ücretli biletin hesabını değiştirmek | Görev kapsamında değil; mevcut davranış korundu |
| Yurt dışı kalkışlar için saat dilimi desteği | Bilette havalimanı bilgisi yok; uydurmak yerine sordum (SORULAR 1) |
| Taşıyıcı iptali ve no-show için ayrı kural | Bilette bu bilgi yok ve kural tanımlı değil (SORULAR 2 ve 3) |
| Genel kural motoru veya kampanya koduna göre ayrı kademe | Tek kural var; README bütün kampanyalı biletler için tek tablo veriyor |
| Yeni bağımlılık eklemek | Node'un test aracı ve `Date` yeterli |

## Bilinen sınırlar

- UTC+3 dışındaki bir havalimanından kalkan uçuşta kalan süre yanlış hesaplanır.
- Kalkıştan sonra istenen iadede kampanyalı bilet yalnız vergileri, tam ücretli bilet tamamını geri verir. Bu, önceki davranışla aynıdır.

## Git düzeni

- `main`: teslim alınan orijinal hal. Paket git geçmişi olmadan geldiği için ilk commit budur.
- `develop`: geliştirme. `feature/kampanyali-iade` buradan açıldı ve buraya birleştirildi.
- `develop` onaylanınca `main`'e birleştirilir.
- Hata düzeltmesi, yeni kural ve dokümanlar ayrı commit'lerdedir. Testler saat dilimi düzeltmesinden (`fix`) itibaren her commit'te geçer; önceki iki commit'te hazır gelen hata görünür.
