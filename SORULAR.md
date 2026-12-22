# Ürün sahibine sorular

1. **Kalkış havalimanının saat dilimini hangi sistem gönderecek?** Hesap yurt dışı kalkışları destekliyor, ama bugünkü bilet verisinde havalimanı veya saat dilimi yok.
   *Şimdilik:* `kalkisSaatDilimi` alanı gönderilirse o kullanılıyor, gönderilmezse Türkiye sayılıyor. "7 gün" 168 saat olarak ölçülüyor; saatin ileri alındığı haftada yurt dışında takvim günüyle bir saat fark ediyor. Takvim günü mü esas alınmalı?

2. **Uçuşu havayolu iptal eder veya uzun süre ertelerse kademeler devre dışı mı kalmalı?** SHY-YOLCU md. 9, bu hallerde yolcuya ödenen fiyat üzerinden 7 gün içinde iade seçeneği tanıyor; md. 16 bunun sözleşmeyle sınırlandırılamayacağını söylüyor. Bilette iadeyi kimin başlattığı bilgisi yok.
   *Şimdilik:* Modül yalnız yolcunun kendi isteğiyle yaptığı iadeyi hesaplıyor; iptal ve erteleme bu modüle gönderilmemeli.

3. **Kalkıştan sonra veya no-show durumunda ne iade edilmeli?** Tabloda bu durum yok.
   *Şimdilik:* Yalnız vergiler iade ediliyor. Örneğin 20.45'te kalkan uçuş için 20.48'de istenen iadede de vergiler geri ödeniyor.

4. **Kural, daha önce satılmış kampanyalı biletlere de uygulanacak mı?** Bugüne kadar bu biletlerde yalnız vergiler iade ediliyordu. Yolcuya satışta bildirilen koşul farklı olabilir ve bilette satış tarihi yok.
   *Şimdilik:* Bütün kampanyalı biletlere uygulanıyor.

5. **Ödenemeyecek kadar küçük basamaklar ödeme sırasında ne olacak?** Hesap yuvarlama yapmıyor, ekran kuruşa yukarı yuvarlıyor. 999,99 TL ücretin %80'i 799,992 TL, ama karta en küçük 1 kuruş iade edilebilir. Kuralı muhasebe mi, ödeme sistemi mi belirliyor?
   *Şimdilik:* Modül tam tutarı (799,992), ekran 800,00 gösteriyor. Ödeme de yukarı yuvarlamalı, yoksa yolcu ekranda gördüğünden az alır.
