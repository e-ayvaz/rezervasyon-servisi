# Testler

- `npm test`: iade kuralı, 70 test. Paket kurulumu gerektirmez.
- `npm run test:ui`: arayüz bileşenleri, 38 test (17'si snapshot). Önce `npm ci`. Bileşen bilerek değiştiyse `npm run test:ui -- -u` snapshot'ı yeniler; fark commit'lenmeden önce okunur.
- `npm run test:all`: hepsi, 246 test.
- `npm run check`: tip kontrolü, lint, bütün testler ve build.
- PR açılınca aynı kontroller GitHub Actions'ta çalışır; her test klasörünün sonucu ayrı görünür.

## Değiştirdiğim

| Test | Değişiklik | Neden |
|---|---|---|
| TK1980 gece uçuşu | Beklenen kalan saat 72 → **69** | Kalkış 02:30 yerel (UTC+3) = önceki gün 23:30 UTC. Eski test yalnız UTC sunucuda geçiyordu ve hatayı gizliyordu |

## Eklediğim

| Test | Neyi koruyor |
|---|---|
| TK1980 için iade tutarı | Saat dilimi hatasının paraya etkisi: 700 TL değil 200 TL |
| Kademeler: 30 gün, tam 7 gün, 7 günden 1 ms az, tam 72 saat, 72 saatten 1 ms az, kalkış anı, kalkıştan sonra | Sınırların doğru tarafta kalması |
| Tam ücretli bilet, kalkışa 1 saat kala | Kademelerin tam ücretli bilete sızmaması |
| Yuvarlamasız tutar: TRY, EUR, KWD (3 basamak), JPY, çok küçük ve çok büyük tutar | Tutarda fark oluşmaması, para biriminden bağımsızlık |
| Kalkış anı: Türkiye, Londra yaz/kış, New York, Tokyo, Katmandu, Berlin saat geçişleri | Yurt içi ve yurt dışı kalkışta doğru süre |
| Saat değişen hafta: İstanbul ve Londra, mart ve ekim; Türkiye'nin 12 ayda da UTC+3 olması | Başka ülkelerin yaz saatinin Türkiye'yi etkilememesi, yurt dışında gerçek sürenin ölçülmesi |
| Atlanan yerel saat ve geçersiz saat dilimi | Var olmayan kalkış anıyla hesap yapılmaması |
| Kalan saat dört farklı sunucu saat diliminde | Sonucun sunucu ayarına bağlı olmaması |
| Geçersiz kalkış saati ve geçersiz iade zamanı | Bozuk veride sessizce yanlış tutar üretilmemesi |
| Geçersiz bilet: bilinmeyen tür, negatif, eksik, `NaN`, sonsuz ve metin tutar | Dışarıdan gelen bozuk veriyle iade hesaplanmaması |
| Sıfır ücretli bilet | Girdi kontrolünün geçerli sıfır tutarı reddetmemesi |
| Kademeler uzun süreden kısaya sıralı | Yanlış sıraya eklenen kademenin sessizce yanlış yüzde vermemesi |
| Süre arttıkça iade azalmaz; iade vergiden az, ödenen toplamdan çok olamaz | Kademeler değişse de geçerli kalması gereken kurallar |
| API (integration): kırılım, son geçerli an ve 1 ms sonrası, tam bilet, hata zarfı | Uç ile kuralın birlikte doğru çalışması |
| API: istemcinin saat veya toplam göndermesi, metin, negatif ve dev tutar, tam bilette bozuk tarih, eksik saat dilimi, büyük gövde | Tutarın dışarıdan değiştirilememesi |
| API yanıt biçimi: başarılı yanıt ve hata zarfı, bütün alanlar elle yazılmış | Alan adlarının ve tutarların fark edilmeden değişmemesi |
| Bileşen snapshot'ları: düğme, form alanları, dil seçimi, iade formu, sonuç, pist | Bir bileşendeki yapı, metin veya stil değişikliğinin hemen görülmesi. Yalnız arayüzde kullanılır; doğru davranışı aşağıdaki testler korur |
| Bileşen davranışı: yazma, seçme, kapalı düğme, etiket ve hata bağı, ilk hatalı alana odak, çöken ekran, dilin saklanması | Bileşenin kullanıcıya ve ekran okuyucuya doğru çalışması |
| Sayfa akışı: seçenekleri yükleme ve yeniden deneme, hesaplama, API hataları, form değişince ve süre dolunca tutarın silinmesi | Ekranın API ile birlikte doğru çalışması (API taklit edilir) |
| Vergi girişi: tutar, yüzde, ondalıklı oran, %100 üstü, ücret boşken yüzde | Yüzdenin doğru tutara çevrilmesi ve iki girişin karışmaması |
| Form seçenekleri ucu: başlangıç değerleri listelerde var, sunulan her yeri ve saat dilimini hesaplama ucu kabul ediyor, anahtarsız verilmiyor | Ekranın, API'nin reddedeceği bir seçenek sunmaması |
| Vergi varsayılanı: Türkiye'de %20, yurt dışında boş; kullanıcının yazdığı değer korunur | Yanlış ülkeye %20 KDV önerilmemesi |
| UTC farkı: kış, yaz, dakikalı fark, atlanan saat | Kalkış saatinin hangi saate göre girildiğinin doğru gösterilmesi |
| Eski arayüz (`src/iade.ts`): hazır testler, saat dilimi aktarımı, bilinmeyen tür | İngilizce modele geçişin dışarıdan görünen davranışı değiştirmemesi |
| Yarım bırakılan istek 408 alır, 500 hatası loga yazılır, bozuk adres ortak zarfla döner, boş `HOST` ağa açılmaz | Servisin canlıda sessizce takılmaması ve açılmaması |
| Güvenlik: eksik, yanlış ve yarım anahtar; istek sınırı; sahte IP başlığı; anahtarsız başlatma | Korumasız uç kalmaması ve sınırın aşılamaması |
| Pist: kademe tarihleri, geçerli kademe, ışık renkleri | Ekrandaki tarih ve oranın API yanıtıyla aynı olması |
| Ortak istek kodu: GET, POST, PUT, PATCH, DELETE, verisiz başarılı yanıt, API hatası, ağ hatası, JSON olmayan yanıt | Her serviste aynı hata davranışı; ekranın yanıtsız kalmaması |
| Son geçerli an: o anda durur, 1 ms sonra silinir | Ekranda süresi geçmiş, yüksek tutar kalmaması |
| Dil: varsayılan İngilizce, iki dilde tutar okuma, dil değişince tutarın korunması, hata kodlarının mesajlara eşlenmesi | Aynı yazımın iki dilde yanlış tutara dönüşmemesi |
| Arayüz mantığı: Türkçe tutar okuma, kuruşa yukarı yuvarlama, satırların toplamı tutması, kalan süre, çizgideki yer | Yanlış okunan veya yanlış gösterilen tutar |

## Testleri nasıl denetledim

- İlk yazdığım kural testleri (o günkü 13 test) teslim alınan kodla çalıştırıldı: 7'si beklendiği gibi kaldı.
- Koda bilerek 7 ayrı hata eklendi (UTC+2, `>=` yerine `>`, %75, 71 saat, vergisiz, yuvarlamasız, saat dilimi eksiz). O günkü kural kuruşa yuvarlıyordu; sonra kaldırıldı. Her birinde en az bir test kaldı.
- Girdi kontrolü eklenmeden önce 8 geçersiz bilet testinin hepsi kaldı. Kontroller tek tek kaldırıldığında ve kademe sırası bozulduğunda da testler kaldı.
- Yurt dışı ve yuvarlamasız hesap için 18 test eski kodda kaldı. Bu bölüme bilerek eklenen 5 hatanın hepsi yakalandı.
- Tutar hesabı 90.000 rastgele örnekte (30.000'i ondalıklı yüzdeyle) Python `Decimal` ile karşılaştırıldı: fark 0. İlk 60.000 örneğin 10.584'ünde düz `number` hesabı farklı sonuç veriyordu.
- Kalkış anı 418 saat diliminde, iki yıla yayılmış 10.868 anda denendi: fark 0.
- Bütün testler `TZ` UTC, İstanbul, New York ve Tokyo iken geçti.
- API'ye bilerek eklenen 4 hatanın (metin tutarı çevirme, fazla alanı silme, isteğe bağlı saat dilimi, yanlış son geçerli an) hepsi yakalandı.
- Güvenliğe bilerek eklenen 3 hatanın (kimlik kontrolünü kaldırma, sınırı kaldırma, sahte IP başlığına güvenme) hepsi yakalandı. Derlenen arayüz paketinde anahtar bulunmadığı kontrol edildi.
- Arayüz Chromium'da denendi: hatalı girdi, kampanyalı ve tam bilet, yurt dışı kalkış, mobil genişlik, servis kapalıyken hata mesajı. Tarayıcının sunduğu 418 saat dilimi ve 159 para biriminin hepsini API kabul etti.
- Son incelemede bulunan girdi hataları (dev tutar, tam bilette bozuk tarih, `0,500` yazımı) için yazılan 6 test düzeltmeden önce kaldı, sonra geçti. Odak, süresi dolan sonuç ve çöken ekran tarayıcıda denendi.
- İngilizce adlara geçişten önceki ve sonraki sürüm 20.000 rastgele bilette karşılaştırıldı: fark 0.
- `npm run dev` üç biçimde kapatıldı (yalnız ekran süreci, Ctrl+C, npm süreci): açık süreç kalmadı. Servis kapanırken gelen isteğin gövdesi tamamlanınca yanıt verdiği denendi.
- Bileşenlere bilerek eklenen 14 hatanın (kopan etiket, kaybolan odak, yanlış tutar satırı, silinmeyen eski sonuç gibi) hepsi yakalandı.
- Tip kontrolü (`strict`) ve lint temiz.
