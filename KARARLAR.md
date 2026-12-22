# Kararlar

## Yaptıklarım

| Karar | Neden |
|---|---|
| Kampanyalı bilette kademeli iade: 7 gün ve üstü %80, 72 saat – 7 gün %50, daha azı %0 | README'deki kural |
| Tam 7 gün %80, tam 72 saat %50 sayılır | README "7 gün ve üstü" ve "72 saatten az" diyor; alt sınırlar kademeye dahil |
| "7 gün" 168 saat sayılır, takvim günü değil | README 72 saati de saatle veriyor; süre tek birimle ölçülür. Türkiye'de fark yok. Saatin ileri alındığı haftada yurt dışında yerel saatle tam 7 gün önce istenen iade 167 saattir ve %50'ye düşer (SORULAR 1) |
| Yüzde yalnız ücrete uygulanır, vergiler her kademede tam iade edilir | README son kademede "yalnız vergiler" diyor; vergiyi yüzdeden ayrı tuttuğunu varsaydım |
| Kalkış saati, kalkış havalimanının IANA saat dilimiyle okunur (`kalkisSaatDilimi`); verilmezse Türkiye sayılır | README saatlerin havalimanının yerel saatinde olduğunu söylüyor. Eski kod sunucunun saat dilimini kullanıyordu: aynı bilet UTC sunucuda 72, İstanbul'da 69 saat çıkıyordu; 1.000 ücret ve 200 vergide 200 yerine 700 iade demekti |
| `+05:00` gibi sabit fark saat dilimi olarak kabul edilmez | Sabit fark yaz saatini izlemez, yılın yarısında yanlış süre verir |
| Havalimanı kodu yerine saat dilimi alınır | Bütün ülkeleri kapsar; güncel tutulması gereken bir havalimanı tablosu gerektirmez |
| Saat geri alınırken iki kez yaşanan kalkış saatinde ilki seçilir; hiç yaşanmayan saat hata verir | README söylemiyor, varsayım |
| TK1980 testinin beklentisi 72'den 69'a düzeltildi | 02:30 yerel saat, önceki gün 23:30 UTC'dir. Eski beklenti hatayı doğru kabul ediyordu |
| Geçersiz kalkış saati kampanyalı bilette hata verir | Aksi halde kalan süre `NaN` olur ve yolcu sessizce %0 kademesine düşerdi |
| Bilinmeyen bilet türü ile negatif, eksik veya sayı olmayan tutar iki bilet türünde de hata verir | Dışarıdan gelen veriyi TypeScript denetleyemez. Önceden `promosyon` türü sessizce kampanyalı sayılıyor, −1.000 TL ücret −600 TL iade üretiyordu |
| İade zamanı (`now`), yolcunun iade talebinin alındığı an sayılır | Talep 72 saat sınırından önce gelip sonra işlenirse yolcu gecikmeden zarar görmemeli. README söylemiyor, varsayım |
| Hesapta tutarlar yuvarlanmaz; işlem ondalık basamaklar korunarak yapılır | Kural yuvarlamadan söz etmiyor; tutarda fark oluşmamalı. Düz `number` hesabı 0,1 + 0,2 gibi toplamlarda hata üretiyordu. Bu düzeltme tam ücretli bilete de uygulanır |
| Hesap para biriminden bağımsızdır; iade biletin para biriminde döner | Yüzde ve toplama her para biriminde aynıdır. Basamak sayısı varsayılmadığı için JPY (0) ve KWD (3) de doğru çalışır. Kullanılmayan bir para birimi alanı eklemedim |
| Kod feature bazlı klasörlerde: `src/features/refund/{domain,api,logic,ui}`; ortak parçalar `src/shared`, sunucu altyapısı `src/platform` | Yeni bir özellik aynı şemayla eklenir. `domain` iade kuralıdır ve Fastify ile React'i tanımaz; `logic` formun React'siz mantığıdır; arayüz `domain`'i tanımaz. `src/iade.ts` giriş noktası olarak kaldı, mevcut import'lar bozulmadı |
| Klasör, dosya, değişken, tip ve API alanı adları İngilizce; dokümanlar Türkçe, ekran iki dilli | Tek dilli kod okunur ve aranır. Tek istisna `src/iade.ts`: teslim alınan `iadeBedeli`, `kalanSaat` ve `Bilet` adlarını korur, içeride İngilizce modele çevirir. Hazır testler böylece aynı adlarla çalışır |
| `npm test` komutu dosya deseniyle çalışır | `--test test/` Node 25'te `MODULE_NOT_FOUND` veriyordu |

### API ve arayüz (görev metninin ötesinde)

README yalnız kuralı istiyor. Kuralı uçtan uca göstermek için küçük bir servis ve tek ekran ekledim; ayrı commit'lerde durur ve kural kodu onlara bağlı değildir.

| Karar | Neden |
|---|---|
| Ekranda sabit iş verisi yok: bilet türleri, para birimi, kalkış yerleri ve saat dilimleri, önerilen vergi oranı ve başlangıç değerleri `GET /v1/refund-options` ucundan gelir | Oran veya liste değişince ekran yeniden yayınlanmaz; Veri şimdilik `refundOptions.ts` dosyasında; veritabanı bağlanınca yalnız orası değişir. Ekran etiketleri çeviri olduğu için ekranda kalır |
| Hesaplama yalnız önizleme: `POST /v1/refund-preview` | Bilet kaynağı ve ödeme sistemi tanımlı değil. İade kaydı oluşturmak yetki, çift iade koruması ve veritabanı ister |
| Saat yalnız sunucudan gelir; istekteki fazla alan reddedilir | İstemci saati veya toplamı gönderip kademeyi değiştirememeli |
| Tutar en fazla 10¹² olabilir; kalkış saati ve saat dilimi tam ücretli bilette de denetlenir | Dev tutar toplamı sonsuza taşırıp `null` döndürüyordu; tutarı etkilemese de bozuk tarih kabul edilmemeli |
| Metin tutar sayıya çevrilmez | Fastify varsayılanı `"1000"`i kabul eder; tutarda tahmin istemiyorum |
| Hata kodları servise özel değildir (`INPUT_INVALID`); ekranın istek kodu ortaktır ve bütün HTTP metotlarını destekler (`apiClient.ts`) | Yeni bir servis güvenliği, hata yönetimini ve istek kodunu hazır alır; kendi kuralını ve ucunu yazıp `buildApp.ts`'e bir satır ekler |
| Yanıt cache'lenmez (`no-store`) | Tutar zamana bağlı; eski yanıt yanlış kademe gösterebilir |
| Yanıtta kırılım ve son geçerli an var | Yolcuya tutarın nedeni ve ne zaman düşeceği söylenebilir |
| Ekranda yalnız yurt içi kalkış, Türkiye saati ve TL var | Görev yurt dışı kalkışı veya başka para birimini istemiyor; seçenekler ekranı karıştırıyordu. API her IANA saat dilimini ve para birimini kabul etmeye devam eder; yeni bir yer `refundOptions.ts` dosyasına bir satırla eklenir, saat metni de o zaman güncellenir |
| Kalkış tarihi ve saati, formun açıldığı anla dolu gelir | Kullanıcı boş alanla başlamaz. Değiştirilmeden hesaplanırsa kalkış geçmiş sayılır ve sonuç bunu yazar |
| UTC farkı kullanıcıya sorulmaz; kalkış yeri ve tarihten bulunup gösterilir | Bilette yerel saat yazar. Fark yaz saatiyle değişir (Londra kışın UTC+0, yazın UTC+1); elle seçtirmek yanlış kademeye yol açabilir |
| Tutar, tarih ve süre yazımı `src/shared/extensions` altındadır; React'e ve iadeye bağlı değildir | Her özellik aynı yazımı kullanır, ekran olmadan test edilir |
| Form alanları `src/shared/ui` altında parametreyle çalışan ortak bileşenlerdir (`TextField`, `SelectField`, `RadioGroup`); iadeye özel metin ve seçenekler `features/refund/ui`'da kalır | Yeni bir ekran aynı alanları hazır kullanır. Atomic Design'ın bütün katmanları kurulmadı, tek ekran için fazla |
| Snapshot yalnız arayüz bileşenlerinde kullanılır; API ve kural testlerinde beklenen değer elle yazılır | Snapshot "değişti" der, "yanlış" diyemez. Tutarda beklentiyi kodun kendisi üretmemeli |
| Bileşen testleri için Vitest ve Testing Library; kural ve API testleri `node:test` ile kalır | Node, TSX dosyasını çalıştıramaz. `npm test` yine kurulum istemez |
| Form değişince veya son geçerli an geçince sonuç silinir | Ekrandaki tutar her zaman ekrandaki bilete ait ve güncel olmalı |
| Hatalı formda ilk hatalı alana odaklanılır; ekran çökerse yenileme düğmeli bir mesaj çıkar | Ekran okuyucu hatayı okumalı, sayfa boş kalmamalı |
| Ekranda vergi dahil fiyat girilir; vergi bu fiyatın içinden ayrılır. Kural ve API ücret ile vergiyi ayrı almaya devam eder | Yolcu ödediği toplamı bilir. 1.200 içindeki %20 vergi 200'dür (1.200 ÷ 1,20 = 1.000), 240 değil. Hazır test 1.000 ücret + 200 vergi için 1.200 beklediğinden kodda ücret vergisizdir; bu değişmedi |
| Vergi ekranda tutar veya yüzde olarak girilir; hesaba ve API'ye her zaman tutar gider | KDV yüzdeli, havalimanı yolcu servis ücreti ise yolcu başına sabittir. İadede verginin yeniden hesaplanması değil, tahsil edilen tutar esastır |
| Vergi varsayılan olarak %20 gelir ve değiştirilebilir | %20, yurt içi uçuşun genel KDV oranıdır (2007/13033 sayılı Karar; yolcu taşımacılığı indirimli listelerde yok). Oran sunucuda yalnız `refundOptions.ts` içindedir, iade hesabı bilmez |
| Tutar ile yüzde arasında geçince yazılı değer silinir; %100 üstü reddedilir | Yazılı 200 TL fark edilmeden %200'e dönüşmemeli |
| Ekranda tutarlar kuruşa yukarı yuvarlanır: 930,682 → 930,69. API tam tutarı döndürür | Yolcu kuruştan küçük bir tutar görmemeli, yuvarlama da onun aleyhine olmamalı. Basamak sayısı para biriminden gelir (JPY 0, KWD 3) |
| Ekranda girilen vergi, isteğe konmadan önce kuruşa yukarı yuvarlanır | Tahsil edilen vergi kuruşludur. Yoksa ekrandaki ücret ve vergi satırlarının toplamı, iade tutarından 1 kuruş farklı görünebilirdi. Vergisiz ücret, fiyattan bu vergi çıkarılarak bulunur; ikisinin toplamı hep girilen fiyattır |

### Güvenlik

| Karar | Neden |
|---|---|
| `/v1` altındaki her uç `Authorization: Bearer` anahtarı ister; `/health` açıktır | Koruma tek yerde (`buildApp.ts`) durur, yeni eklenen uç da kendiliğinden korunur |
| `API_TOKEN` yoksa veya 32 karakterden kısaysa servis başlamaz | Ayar unutulunca korumasız açılmamalı. `npm run dev` her açılışta geçici bir anahtar üretir; repoda anahtar yok |
| Anahtar tarayıcıya gönderilmez, isteğe sunucu ekler | Tarayıcıya giden her değeri kullanıcı okuyabilir |
| Bir istek en fazla 10 saniyede tamamlanmalı; servis kapanırken başlamış istekler yanıtlanır, en fazla 10 saniye beklenir | Yarım bırakılan istekler bağlantıyı veya kapanmayı süresiz tutmamalı |
| Boş `HOST` da `127.0.0.1` sayılır | Yoksa boş ayar servisi bütün ağa açardı |
| Anahtarlar sabit süreli karşılaştırılır (`timingSafeEqual`) | Yanıt süresinden anahtar tahmin edilememeli |
| IP başına dakikada 60 istek; aşılınca 429 ve `Retry-After` | Kimlik kontrolünden önce çalışır, yanlış anahtar denemeleri de sayılır. 60 başlangıç değeridir, `RATE_LIMIT_PER_MINUTE` ile değişir ve gerçek trafiğe göre ayarlanmalıdır |
| İstek sınırı için `@fastify/rate-limit` | Fastify ekibinin bakımını yaptığı eklenti; bellek ve süre yönetimini yeniden yazmaya değmez |

### Ekran tasarımı

Sonuç, kalkışa giden bir pist olarak çizildi. Gerçek pistlerde orta hat ışıkları sona doğru beyazdan kırmızı-beyaza, sonra kırmızıya döner ([FAA AIM 2-1](https://www.faa.gov/Air_traffic/publications/aim_html/chap2_section_1.html)); bu sıra %80, %50 ve %0 kademelerini anlatır. Pist ölçekli bir zaman ekseni değildir, her kademe eşit yer kaplar. Hiçbir havayolunun logosu veya marka rengi kullanılmadı.

### Dil desteği

| Karar | Neden |
|---|---|
| Ekran İngilizce açılır, Türkçe seçilebilir; seçim tarayıcıda saklanır | Türkçe bilmeyen yolcu ve çalışan da kullanabilir |
| Metinler tek dosyada (`messages.ts`); eksik çeviri tip hatası verir | İki dil için ayrı bir çeviri kütüphanesine gerek yok |
| Tutar, seçili dilin yazımıyla okunur; uymayan yazım reddedilir ve okunan tutar alanın altında gösterilir | "1.250" Türkçede 1250, İngilizcede 1,25'tir. Yanlış anlaşılan tutar hesaplamadan önce görülmeli |
| Dil değişince yazılmış tutarın değeri korunur, yazımı çevrilir | Aynı metin başka bir tutara dönüşmemeli |
| Hata mesajı API'nin metninden değil, hata kodundan üretilir | API mesajı tek dilli; kod sabit bir sözleşmedir |

## Bilerek yapmadıklarım

| Yapmadığım | Neden |
|---|---|
| Tam ücretli biletin iade kuralını değiştirmek | Görev kapsamında değil; yine ücretin ve vergilerin tamamı iade edilir |
| Kur çevrimi | İade, ödemenin yapıldığı para birimindedir |
| Taşıyıcı iptali ve no-show için ayrı kural | Bilette bu bilgi yok ve kural tanımlı değil (SORULAR 2 ve 3) |
| Genel kural motoru veya kampanya koduna göre ayrı kademe | Tek kural var; README bütün kampanyalı biletler için tek tablo veriyor |
| İade hesabına bağımlılık eklemek | Kural kodu ve `npm test` yalnız Node ile çalışır; paketler API ve arayüz içindir |

## Bilinen sınırlar

- `Bilet` tipindeki tutarlar `number` olarak kaldı, çünkü tip hazır geldi. `number` yaklaşık 15 anlamlı basamağı doğru taşır; bilet tutarları için yeterlidir.
- `iadeBedeli` doğrudan çağrılır ve `kalkisSaatDilimi` verilmezse Türkiye saati varsayılır; yurt dışında kalan süre yanlış çıkar. API'de alan bu yüzden zorunludur (SORULAR 1).
- Ekran varış yerini sormaz. Türkiye'den yurt dışına uçuşta KDV yoktur ama %20 önerisi yine gelir; kullanıcı biletteki tutarı girmelidir. Öneri havalimanı servis ve güvenlik ücretlerini de içermez, bunlar yolcu başına sabittir.
- Yüzdeyle girilen vergi yukarı yuvarlanır; bilette yazan tutardan 1 kuruş farklı olabilir. Biletteki tutar biliniyorsa o girilmelidir.
- API'nin `message` alanı Türkçedir; istemciler `code` alanını kullanmalıdır. Tarih seçicinin görünümünü seçili dil değil, tarayıcı belirler.
- API anahtarı çağıran uygulamayı doğrular, yolcuyu değil. Kullanıcı tablosu ve kimlik sağlayıcı tanımlı olmadığı için oturum ve JWT eklenmedi; kurumun sistemi belli olunca yalnız `src/platform/auth.ts` değişir.
- İstek sayacı süreç belleğindedir: birden fazla sunucuda ortak sayaç (ör. Redis) gerekir. Arayüz vekil sunucu üzerinden geldiği için bütün kullanıcıları tek IP sayılır; canlıda güvenilen vekilin adresi tanımlanmalıdır.
- Anahtarı isteğe Vite geliştirme sunucusu ekler; canlıda bu işi yapan bir sunucu katmanı ve HTTPS gerekir. API varsayılan olarak yalnız `127.0.0.1` dinler.
- Bileşen testleri jsdom'da çalışır; yerleşimi ve renkleri çizmez. Görünüm tarayıcıda elle denendi.
- API sonucu, para biriminin en küçük biriminden küçük basamak içerebilir: 999,99 ücretin %80'i 799,992'dir, ekranda 800,00 görünür. Ödeme adımında ne yapılacağı açık (SORULAR 5).
- Kalkıştan sonra istenen iadede kampanyalı bilet yalnız vergileri, tam ücretli bilet tamamını geri verir. Bu, önceki davranışla aynıdır.

## Git düzeni

- `main`: onaylanan kod. Paket git geçmişi olmadan geldiği için ilk commit teslim alınan orijinal haldir.
- `develop`: geliştirme. Feature branch'leri (`feature/...`) buradan açıldı ve buraya birleştirildi.
- `develop` onaylanınca `main`'e birleştirilir.
- `main` veya `develop`'a açılan her PR'da GitHub Actions çalışır (`.github/workflows/checks.yml`). Her test klasörü ayrı bir iştir ve kendiliğinden bulunur; iade kuralı ayrıca paket kurmadan üç saat diliminde denenir. Tip kontrolü, lint ve build de ayrı işlerdir. Kontroller desteklenen LTS sürümü Node 26 ile yapılır.
- Hata düzeltmesi, yeni kural ve dokümanlar ayrı commit'lerdedir. Testler saat dilimi düzeltmesinden (`fix`) itibaren her commit'te geçer; önceki iki commit'te hazır gelen hata görünür.
