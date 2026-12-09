# T1 Personel Yönetimi — Alınan Dersler

**Belge kimliği:** MAN.2-DRS-2026-12-09-T1
**Süreç:** MAN.2 — Proje Değerlendirme ve Kontrol (YAKLAŞIM §2.4)
**Modül:** T1 Personel Yönetimi · **Hazırlayan:** Bilgi İşlem · **Tarih:** 2026-12-09

Her ders üç soruya cevap verir: ne oldu, neden oldu, sonraki modülde ne değişecek. "Ne değişecek" sütunundaki her madde T2'nin ilgili adımında uygulanır. Uygulama T2'nin kapanış gözden geçirmesinde kontrol edilir. Maddelerin çoğu bir düzeltici işe bağlıdır; iş kapanınca madde bir kural ya da otomatik denetim olarak yerinde durur.

---

## Dersler

| # | Ne oldu | Neden | T2'de ne değişecek |
|---|---|---|---|
| D-09 | Kabul adayı hazır olduktan sonra oturum iki kez ertelendi; aday 20 gün bekledi, erteleme plana 10 gün geç işlendi | Kabul tarihi aday etiketlenmeden önce İK ile kesinleşmemişti; plandaki hedef tarihin geçtiğini fark eden bir denetim yoktu | Kabul oturumu tarihi aday etiketlenmeden önce İK ile kesinleşir ve karar defterine yazılır. Plan §5.2'de hedef tarihi geçmiş satır zamanlanmış taramayla issue'ya döner (#489) |
| D-10 | Durum raporu 2 ve 3 Üst Yönetim'e iletilmedi; Üst Yönetim'in kararları Bilgi İşlem'de kaldı (`KR-139`) | İletim yalnızca belgede yazılı bir adımdı; karar veren ile uygulayan aynı kişi (R-05) | Durum raporu, iletim tarihi yazılmadan bir sonraki rapor birleştirilemez. Karar defterinde kararı RACI'deki A rolü vermemişse durum "Teyit bekliyor" olur (#487) |
| D-11 | Entegrasyon raporu ve SYG baseline'ı ikinci modülde de kabul edilen sürüme bağlanmadı | Kural YAKLAŞIM'da yazılıydı ama sürüm kontrol listesinde adım değildi. T3'teki düzeltme yalnızca o modülün belgesinde yapıldı | Kabul kanıtı olan her belge sürüm kontrol listesinde bir adımdır ve CI'da denetlenir. SYG baseline'ı bu PR'da bağlandı; entegrasyon raporu #488 ile bağlanır |
| D-12 | Adaydan sonra `main`'e gelen iki düzeltme (#469, #473) kabul edilen sürümde yok; İK bundan habersiz kabul verdi | "Adaydan sonra gelen düzeltmeler ve kararı" adımı yoktu | Sürüm kontrol listesi B1: adaydan sonra `main`'e gelen düzeltmelerin listesi, yeni aday kararı ve İK'ya bilgi (#486) |
| D-13 | İK'nın imzalayacağı formda bir teyit maddesinin başlığı eski anlamda kaldı (T-10) | Boş form plan değiştiğinde yeniden üretilmedi | Formdaki teyit maddesi başlıkları plandaki tablodan üretilir ya da CI'da karşılaştırılır (#486) |
| D-14 | İki ürün hatası, önceki "yalnızca bu ekran" düzeltmelerinin tekrarıydı (#357 → #419, #373 → #469) | Hata kaydı "aynı sınıf başka nerede?" diye sormuyor | `[HATA]` kaydında sınıf taraması zorunlu alan; kalıcı önlem ilk düzeltmede (#491) |
| D-15 | Sunucuda elle yapılan üç işlemde yazılı adım gerçekleşmedi (13.11, 01.12, 07.12) | Doğrulama (A6) yalnızca kurulum betiğinin içinde çalışıyor | Her elle işlemin son adımı kurulumdan bağımsız doğrulama komutudur; sonucu dağıtım kaydına yazılır (#490) |
| D-16 | Kurulum ve geri dönüş betiklerinin dört kusuru ilk canlı kullanımda bulundu | Betikler yalnızca sunucuda çalışıyor; CI'da sınanmıyor | Betikler CI'da geçici yığında yerel kipte sınanır (#493) |
| D-17 | SYG-PERS'in ilk satırı 22 gün bozuk kaldı; karar defterinde iki kararın durumu 22 gün yer değiştirmiş kaldı | Betikle yapılan düzenleme metni yanlış yere yazdı; inceleme ve CI ikisini de görmedi | İlk satır denetimi (belge tutarlılığı kural 13) eklendi. "Değiştirildi →" tutarlılığı #495 ile eklenir. Belge düzenleyen betik, sonucu dosyanın başını ve değişen satır sayısını göstererek doğrular |

## T3 derslerinden sürdürülecekler

| # | Durum |
|---|---|
| D-02 | Kısmen uygulandı. Kullanılmayan parametreyi yakalayan otomatik test T2'de eklenir (#496) |
| D-07 | Kısmen uygulandı. Ortak belgeye dokunan PR'lar sırayla açılır; açık bir PR varken ikincisi ona dayandırılır |

## Sürdürülecek iyi uygulamalar

| # | Uygulama | Neden işe yaradı |
|---|---|---|
| İ-05 | Kabul öncesi plan–kod–gereksinim karşılaştırması | İki gereksinim–test farkını ve bir ürün hatasını İK görmeden yakaladı (#419, #420) |
| İ-06 | Prova ve İK ön denemesinin adaydan önce yapılması (T3 D-01) | Tek aday yetti; kabulde hata çıkmadı |
| İ-07 | Canlı geri dönüş provasının adayla aynı pencerede yapılması | Betiğin kendi kusurunu (#444) gerçek bir geri dönüş gerekmeden buldu |
| İ-08 | Her yeni denetim kuralının uymayan bir örnekle kendini sınaması | Kurallar dönem boyunca tuttu; sessizce etkisiz kalan kural çıkmadı |
| İ-09 | Kabul katılımcılarının İK ve Bilgi İşlem dışından seçilmesi (T3 D-08) | Kullanıcı gözüyle değerlendirme; izin listesi bu seçimle güncellendi |

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-09 | 1.0 | İlk sürüm (#485) | Bilgi İşlem |
