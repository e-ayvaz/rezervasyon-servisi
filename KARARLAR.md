# Kararlar

## İade kuralı

| Karar | Neden |
|---|---|
| Tam 7 gün %80, tam 72 saat %50 sayılır | README "7 gün ve üstü" ve "72 saatten az" diyor |
| "7 gün" 168 saattir, takvim günü değil | 72 saat de saatle verilmiş; süre tek birimle ölçülür (SORULAR 1) |
| Yüzde yalnız ücrete uygulanır, vergiler hep tam iade edilir | README son kademede "yalnız vergiler" diyor; diğer kademeler için varsayım |
| Kalkış saati, sunucunun değil kalkış yerinin saat dilimiyle okunur | Eski kod aynı bilette UTC sunucuda 72, İstanbul'da 69 saat buluyordu: 200 yerine 700 TL iade |
| TK1980 testinin beklentisi 72'den 69'a düzeltildi | 02:30 yerel saat, önceki gün 23:30 UTC'dir. Eski beklenti hatayı doğru sayıyordu |
| Bozuk veri (tür, tutar, kalkış saati) hata verir | Yoksa yanlış iade sessizce hesaplanırdı |
| Süre, iade talebinin alındığı ana göre ölçülür | İşlem gecikirse yolcu zarar görmemeli. Varsayım |
| Hesapta yuvarlama yok; ekranda kuruşa yukarı yuvarlanır | Kural yuvarlamadan söz etmiyor; ekranda da yolcunun aleyhine olmamalı (SORULAR 5) |

## API ve ekran

README yalnız kuralı istiyor. Kuralı uçtan uca göstermek için küçük bir API ve tek ekran ekledim; kural kodu onlara bağlı değildir.

| Karar | Neden |
|---|---|
| API yalnız tutarı hesaplar, iade kaydı oluşturmaz | Bilet kaynağı ve ödeme sistemi tanımlı değil |
| Saat sunucudan gelir, istekteki fazla alan reddedilir | İstemci kademeyi değiştirememeli |
| Ekranda vergi dahil fiyat girilir, vergi içinden ayrılır | Yolcu ödediği toplamı bilir. 1.200 içindeki %20 vergi 200'dür, 240 değil |
| Vergi %20 gelir, değiştirilebilir | Yurt içi uçuşun genel KDV oranı (2007/13033 sayılı Karar) |
| Ekranda yalnız yurt içi kalkış, Türkiye saati ve TL var | Görev fazlasını istemiyor. API diğer saat dilimlerini ve para birimlerini de kabul eder |
| Şehirler, vergi oranı ve başlangıç değerleri API'den gelir | Değişince ekranın yeniden yayınlanması gerekmez |
| Form değişince veya süre dolunca sonuç silinir | Ekrandaki tutar hep güncel olmalı |

## Mimari ve güvenlik

| Karar | Neden |
|---|---|
| Özellik bazlı klasörler: `src/features/refund/{domain,api,logic,ui}` | Yeni özellik aynı şemayla eklenir; kural, API'yi ve ekranı tanımaz |
| Kod adları İngilizce; `src/iade.ts` eski Türkçe adları korur | Hazır testler ve mevcut import'lar çalışmaya devam eder |
| `/v1` altındaki her uç anahtar ister, IP başına dakikada 60 istek kabul eder | Yeni eklenen uç da kendiliğinden korunur |
| Canlıda (`npm start`) anahtar yoksa servis başlamaz; yerelde servis kendisi üretir. Anahtar tarayıcıya gitmez | Ayar unutulunca korumasız açılmamalı, projeyi deneyen de ayarla uğraşmamalı |
| Beklenen tutarlar testlerde elle yazılır, snapshot yalnız ekran bileşenlerinde | Beklentiyi kodun kendisi üretmemeli |

## Bilerek yapmadıklarım

- **Tam ücretli bilet:** Görev yalnız kampanyalı bileti istediği için ekranda yok. Hazır gelen kuralı ve testi değişmedi: ücretin ve vergilerin tamamı iade edilir.
- **Havayolu iptali ve no-show:** Kural tanımlı değil (SORULAR 2 ve 3).
- **Genel kural motoru, veritabanı, ödeme, kur çevrimi:** Bu görev için gerekmiyor.

## Bilinen sınırlar

- %20 yalnız KDV'dir. Bilette havalimanı ücreti varsa vergi, tutar olarak girilmelidir. Türkiye'den yurt dışına uçuşta KDV yoktur ama öneri yine %20 gelir, çünkü ekran varış yerini sormaz.
- `iadeBedeli` saat dilimi verilmeden çağrılırsa Türkiye saati sayılır.
- Anahtar uygulamayı doğrular, yolcuyu değil. Kullanıcı girişi yok.
- Anahtarı isteğe geliştirme sunucusu ekler; canlıda bunu yapan bir sunucu, HTTPS ve ortak istek sayacı gerekir.

## Git düzeni

Geliştirme `develop`'ta yapılır, PR ile `main`'e birleştirilir; kontroller PR açılınca çalışır. İlk commit teslim alınan orijinal koddur.
