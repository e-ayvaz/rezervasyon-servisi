# Yapay zekâ günlüğü

Araç: Claude Code. Yalnız projeyi etkileyen işler yazıldı, sırasıyla.

## Kullandığım agent'lar

| Agent | Ondan istediğim |
|---|---|
| Araştırma | Benzer projelerin kurallarını ve nasıl geliştirildiğini incelemek |
| Mimari | Klasör yapısı, güvenlik, özellik bazlı testler ve SOLID için plan |
| Arayüz tasarımı | Etkileyici ve erişilebilir bir ekran |
| Kod incelemesi | Projeyi baştan sona ayrı bir gözle değerlendirmek |
| Backend denetimi | Kıdemli TypeScript geliştiricisi gözüyle kontrol; bulguyu çalıştırarak kanıtlar, kodu değiştirmez |

## İşler

| Ne istedim | Araç | Ne yaptım (kabul / düzelttim / reddettim) |
|---|---|---|
| Kod yazılmadan önce fizibilite | Claude Code | **Düzelttim.** Kendi kural dosyalarıma bakmadan hazırlamıştı; hangilerini okuduğunu sorup eksikleri okuttum |
| Hazır kodun incelenmesi, kademeli iade kuralı ve testleri | Claude Code | **Kabul ettim.** Kalan sürenin sunucunun saat dilimine bağlı olduğunu ve TK1980 testinin bu hatayı doğru saydığını buldu: 72 değil 69 saat |
| Benzer projelerin araştırılması ve mimari plan | İki ayrı agent | **Kısmen kabul ettim.** Özellik bazlı klasör yapısını aldım, veritabanı ve ödeme katmanlarını almadım. Plan API ve ekranı bu teslim için fazla buluyordu; kuralı uçtan uca göstermek için ikisini de istedim |
| İade tutarının hesabı | Claude Code | **Kısmen reddettim.** Tutarı hesapta kuruşa yuvarlıyordu, kuralda böyle bir şey yok; bunu kaldırttım. Ekrandaki sonucu değerlendirip doğru buldum: 999,99 ücretin %80'i 799,992, ekranda yukarı yuvarlanıp 800,00 görünüyor |
| Yurt dışı kalkış ve farklı para birimleri | Claude Code | **Düzelttim.** Kalkışı sabit UTC+3 sayıyordu; her ülke için çalışan bir yapı istedim. Seçenekler ekranı karıştırınca formu yurt içi kalkışa, Türkiye saatine ve TL'ye indirttim; API diğerlerini desteklemeye devam ediyor |
| Ekrandaki veriler ve vergi girişi | Claude Code, tasarım agent'ı | **Düzelttim.** Vergi yüzdeyle de girilebilsin istedim. Ekranda sabit yazılmış şehir, para birimi ve KDV oranını API'ye taşıttım |
| Arayüz testleri | Claude Code | **Düzelttim.** Snapshot'ı API için yazmıştı; bileşenlere taşıttım ve bileşen testleri eklettim |
| CI (GitHub Actions) | Claude Code | **Düzelttim.** Her test klasörü ayrı iş olarak çalışsın istedim. İlk hali branch push'unda da çalışıyordu, yalnız PR'da çalışacak şekilde değiştirttim |
| Bitmiş işin kıdemli backend geliştiricisi gözüyle denetimi | Denetim agent'ı | **Kabul ettim.** Yüksek önemli bulgu çıkmadı, bulduğu eksikleri düzelttirdim. Önerdiği istek süresi sınırı testten geçtiği halde çalışmıyordu; Claude Code yarım istek gönderince ortaya çıktı, ayar ve test düzeltildi |

## Çıktıyı nasıl denetledim

- **Ben:** Ekranı kullanarak denedim; 930,682 gibi kuruşu taşan tutarı ve birbirine yapışan düğmeleri burada gördüm. PR'ları GitHub'da kendim birleştirdim.
- **Araç:** Koda bilerek hata koyup testlerin yakaladığını gösterdi, testleri farklı saat dilimlerinde çalıştırdı. İsteğim üzerine ayrı bir agent da bütün işi denetledi. Ayrıntı: `TESTLER.md`.
