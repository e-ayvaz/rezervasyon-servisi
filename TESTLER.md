# Testler

Çalıştırma: `npm test` (57 test)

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
| Atlanan yerel saat ve geçersiz saat dilimi | Var olmayan kalkış anıyla hesap yapılmaması |
| Kalan saat dört farklı sunucu saat diliminde | Sonucun sunucu ayarına bağlı olmaması |
| Geçersiz kalkış saati ve geçersiz iade zamanı | Bozuk veride sessizce yanlış tutar üretilmemesi |
| Geçersiz bilet: bilinmeyen tür, negatif, eksik, `NaN`, sonsuz ve metin tutar | Dışarıdan gelen bozuk veriyle iade hesaplanmaması |
| Sıfır ücretli bilet | Girdi kontrolünün geçerli sıfır tutarı reddetmemesi |
| Kademeler uzun süreden kısaya sıralı | Yanlış sıraya eklenen kademenin sessizce yanlış yüzde vermemesi |
| Süre arttıkça iade azalmaz; iade vergiden az, ödenen toplamdan çok olamaz | Kademeler değişse de geçerli kalması gereken kurallar |

## Testleri nasıl denetledim

- Yeni `iade.test.ts` eski kodla çalıştırıldı: 13 testin 7'si beklendiği gibi kaldı.
- Koda bilerek 7 ayrı hata eklendi (UTC+2, `>=` yerine `>`, %75, 71 saat, vergisiz, yuvarlamasız, saat dilimi eksiz). O günkü kural kuruşa yuvarlıyordu; sonra kaldırıldı. Her birinde en az bir test kaldı.
- Girdi kontrolü eklenmeden önce 8 geçersiz bilet testinin hepsi kaldı. Kontroller tek tek kaldırıldığında ve kademe sırası bozulduğunda da testler kaldı.
- Yurt dışı ve yuvarlamasız hesap için 18 test eski kodda kaldı. Bu bölüme bilerek eklenen 5 hatanın hepsi yakalandı.
- Tutar hesabı 60.000 rastgele örnekte Python `Decimal` ile karşılaştırıldı: fark 0. Aynı örneklerin 10.584'ünde düz `number` hesabı farklı sonuç veriyordu.
- Kalkış anı 418 saat diliminde, iki yıla yayılmış 10.868 anda denendi: fark 0.
- Bütün testler `TZ` UTC, İstanbul, New York ve Tokyo iken geçti.
- TypeScript 5.9 `--strict` tip kontrolü temiz. `tsc` projeye eklenmedi, dışarıdan çalıştırıldı.
