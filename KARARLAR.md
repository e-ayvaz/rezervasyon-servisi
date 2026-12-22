# Kararlar

## Yaptıklarım

| Karar | Neden |
|---|---|
| Kampanyalı bilette kademeli iade: 7 gün ve üstü %80, 72 saat – 7 gün %50, daha azı %0 | README'deki kural |
| Tam 7 gün %80, tam 72 saat %50 sayılır | README "7 gün ve üstü" ve "72 saatten az" diyor; alt sınırlar kademeye dahil |
| Yüzde yalnız ücrete uygulanır, vergiler her kademede tam iade edilir | README son kademede "yalnız vergiler" diyor; vergiyi yüzdeden ayrı tuttuğunu varsaydım |
| Kalkış saati, kalkış havalimanının IANA saat dilimiyle okunur (`kalkisSaatDilimi`); verilmezse Türkiye sayılır | README saatlerin havalimanının yerel saatinde olduğunu söylüyor. Eski kod sunucunun saat dilimini kullanıyordu: aynı bilet UTC sunucuda 72, İstanbul'da 69 saat çıkıyordu; 1.000 ücret ve 200 vergide 200 yerine 700 iade demekti |
| Havalimanı kodu yerine saat dilimi alınır | Bütün ülkeleri kapsar; güncel tutulması gereken bir havalimanı tablosu gerektirmez |
| Saat geri alınırken iki kez yaşanan kalkış saatinde ilki seçilir; hiç yaşanmayan saat hata verir | README söylemiyor, varsayım |
| TK1980 testinin beklentisi 72'den 69'a düzeltildi | 02:30 yerel saat, önceki gün 23:30 UTC'dir. Eski beklenti hatayı doğru kabul ediyordu |
| Geçersiz kalkış saati kampanyalı bilette hata verir | Aksi halde kalan süre `NaN` olur ve yolcu sessizce %0 kademesine düşerdi |
| Bilinmeyen bilet türü ile negatif, eksik veya sayı olmayan tutar iki bilet türünde de hata verir | Dışarıdan gelen veriyi TypeScript denetleyemez. Önceden `promosyon` türü sessizce kampanyalı sayılıyor, −1.000 TL ücret −600 TL iade üretiyordu |
| `simdi`, yolcunun iade talebinin alındığı an sayılır | Talep 72 saat sınırından önce gelip sonra işlenirse yolcu gecikmeden zarar görmemeli. README söylemiyor, varsayım |
| Tutarlar yuvarlanmaz; hesap ondalık basamaklar korunarak yapılır | Kural yuvarlamadan söz etmiyor; tutarda fark oluşmamalı. Düz `number` hesabı 0,1 + 0,2 gibi toplamlarda hata üretiyordu. Bu düzeltme tam ücretli bilete de uygulanır |
| Hesap para biriminden bağımsızdır; iade biletin para biriminde döner | Yüzde ve toplama her para biriminde aynıdır. Basamak sayısı varsayılmadığı için JPY (0) ve KWD (3) de doğru çalışır. Kullanılmayan bir para birimi alanı eklemedim |
| Kademeler ve varsayılan saat dilimi `src/data/`, tip `src/types/`, süre ve tutar hesabı `src/utils/` altında | Kural değişince tek dosya değişir. `src/iade.ts` giriş noktası olarak kaldı, mevcut import'lar bozulmadı |
| `npm test` komutu dosya deseniyle çalışır | `--test test/` Node 25'te `MODULE_NOT_FOUND` veriyordu |

## Bilerek yapmadıklarım

| Yapmadığım | Neden |
|---|---|
| Tam ücretli biletin iade kuralını değiştirmek | Görev kapsamında değil; yine ücretin ve vergilerin tamamı iade edilir |
| Kur çevrimi | İade, ödemenin yapıldığı para birimindedir |
| Taşıyıcı iptali ve no-show için ayrı kural | Bilette bu bilgi yok ve kural tanımlı değil (SORULAR 2 ve 3) |
| Genel kural motoru veya kampanya koduna göre ayrı kademe | Tek kural var; README bütün kampanyalı biletler için tek tablo veriyor |
| Yeni bağımlılık eklemek | Node'un test aracı ve `Date` yeterli |

## Bilinen sınırlar

- `Bilet` tipindeki tutarlar `number` olarak kaldı, çünkü tip hazır geldi. `number` yaklaşık 15 anlamlı basamağı doğru taşır; bilet tutarları için yeterlidir.
- Yurt dışı kalkışta `kalkisSaatDilimi` gönderilmezse Türkiye saati varsayılır ve kalan süre yanlış çıkar (SORULAR 1).
- Sonuç, para biriminin en küçük biriminden küçük basamak içerebilir: 999,99 ücretin %80'i 799,992'dir. Ödeme adımında ne yapılacağı açık (SORULAR 5).
- Kalkıştan sonra istenen iadede kampanyalı bilet yalnız vergileri, tam ücretli bilet tamamını geri verir. Bu, önceki davranışla aynıdır.

## Git düzeni

- `main`: teslim alınan orijinal hal. Paket git geçmişi olmadan geldiği için ilk commit budur.
- `develop`: geliştirme. Feature branch'leri (`feature/...`) buradan açıldı ve buraya birleştirildi.
- `develop` onaylanınca `main`'e birleştirilir.
- Hata düzeltmesi, yeni kural ve dokümanlar ayrı commit'lerdedir. Testler saat dilimi düzeltmesinden (`fix`) itibaren her commit'te geçer; önceki iki commit'te hazır gelen hata görünür.
