# T1 Personel Yönetimi — Kabul Planı

**Belge kimliği:** TEC.11-PLN-T1
**Süreç:** TEC.11 — Geçerleme (`TEC.11.BP1`, `BP2`)
**Modül:** T1 Personel Yönetimi
**Ölçüt:** `PG-PERS` 1.9: 45 onaylı paydaş gereksinimi ve kabul kriterleri (İK onayı 19.10.2026; PG-PERS-45 20.10.2026)
**Hazırlayan:** Bilgi İşlem · **Gözden geçirecek ve kabul kararını verecek:** İK
**Son güncelleme:** 2026-12-08 · **Durum:** **Uygulandı (0.12).** Kabul oturumu 08.12.2026; karar **Kabul** (`KR-153`; `TEC.11-gecerleme/kayitlar/2026-12-08-t1-kabul-formu.md`, rapor `TEC.11-gecerleme/raporlar/2026-12-08-t1-kabul-raporu.md`). Hazırlık geçmişi: Plan–kod–gereksinim karşılaştırması yapıldı (#419, #420). Bilgi İşlem provası 15.11.2026'da yapıldı: 13 senaryo uygulandı; 2 farklılık (PKS-05: UAT #419'dan önceki sürümdeydi; PKS-07: #423) ve 2 değişiklik talebi (PKS-01: #424; PKS-03: #425). İK iki talebi 16.11.2026'da kabulden önce yapılmak üzere onayladı; #424 T-15, #425 T-16 olarak eklendi. İK ön denemesi 17.11.2026'da UAT'de (`v0.2.0-111-g44731d7`) yapıldı; sorun bildirilmedi. İK, aktarılan LOGO geçmişi dönemlerinin bir kısmını LOGO'da düzelteceğini bildirdi; düzeltmelerin yansıması için değişiklik talebi #432 (T-16 genişledi). Provanın bulguları kapandı: farklı sonuç veren ve değişiklik talebi doğuran senaryolar (PKS-01, 03, 05, 07) 17.11.2026'da UAT'de (`v0.2.0-113-g1eaee8f`) yeniden denendi; sorun yok. İK gözden geçirmesi bekleniyor (#399). 20.11.2026: plan ve kabul formu İK'ya gönderildi, oturum randevusu istendi; oturum 23–27.11.2026 haftasında (`KR-151`, #458). 07.12.2026: İK katılımcıları belirledi ve kullanım notunu verdi; yeni katılımcılar UAT izin listesinde ve çalışan uygulamada etkin. Oturum **08.12.2026 15:00** (`KR-152`, #475)

> **Kimlikler:** T3 planındaki `KS-` ve `KG-` kimlikleri izlenebilirlik matrisinin T3
> satırlarında kullanılıyor. T1'de karışmasın diye senaryolar `PKS-`, kanıt gösterimleri
> `PKG-`, inceleme maddesi `PİN-` önekini taşır.

---

## 1. Amaç

T1'in, İK'nın 19.10.2026'da onayladığı gereksinimleri **gerçek kullanımda** karşıladığını
İK ve personelle birlikte göstermek ve İK'nın kabul kararını (G3) almak.

---

## 2. Katılımcılar

Katılımcıları İK seçer (TEC.11 YAKLAŞIM §2.1). T1 ekranlarının çoğu İK'nın ekranıdır; personel
yalnızca kendi profilini, "İK'ya bildir"i ve telefonu dener.

| Rol | Kim | Görevi | İstenen özellik |
|---|---|---|---|
| Kabul kararı | İK birim yöneticisi | Kabul formunu imzalar (G3) | — |
| İK kullanıcısı | İK'dan 1–2 kişi | PKS-01…05, 07, 09…12'yi ve PKS-08'in İK adımını uygular; PKS-13'ün 4. adımını teyit eder | UAT'de hesabı ve İK rolü var (#383) |
| Personel 1 | İK dışından personel | PKS-06, 07 | Rolü yok, hesabı var. LOGO'da adresi ve kan grubu kayıtlı |
| Personel 2 | İK dışından personel | PKS-08 (telefon) | Rolü yok, hesabı var; kendi cep telefonuyla katılır |
| Sistem yöneticisi | Bilgi İşlem (Doğuş Uçanok) | PKS-13'ü uygular; kanıt gösterimini yapar; gözlem notu tutar | — |

- T3 kabulünün katılımcıları UAT izin listesinde kalır (`KR-106`); hesapları da vardır. İK onları yeniden seçebilir.
- **Örnek kişiler:** Bazı senaryolar belirli kayıtlar ister:
  - çok sicilli kişi;
  - LOGO'da önceki soyadı dolu kadın personel;
  - medeni hâli Evli olan kişi;
  - ünvanı boş kayıt;
  - uzun süre önce ayrılmış kişi.

  Bilgi İşlem provada (#399) her birinden UAT'de en az bir kayıt olduğunu **sayıyla**
  doğrular. Kişiyi oturumda İK ekranda kendisi bulur; adlar depoya yazılmaz.

  **Sayım (15.11.2026, UAT veritabanı, yalnızca sayı):**

  | Örnek | Sayı |
  |---|---|
  | Birden fazla sicili olan kişi (ikisi aktif olan) | 146 (14) |
  | Önceki soyadı dolu kadın personel | 238 |
  | Medeni hâli Evli | 441 |
  | Güncel atamasında ünvanı boş kayıt | 16 |
  | Aktif sicili olmayan, 1 yıldan önce ayrılmış kişi | 717 |
  | 10 yıldan önce ayrılmış kişi | **0** — UAT'deki en eski ayrılış 2019'dadır. PG-PERS-38'in "10 yıldan fazla" kısmı PKG-12'de gösterilir (#420) |
  | Evlilik bilgisi girilmiş, medeni hâli Evli olmayan | 0 — PKS-04'teki bu durum oturumda gösterilmez |

---

## 3. Ortam ve sürüm

| | |
|---|---|
| Ortam | UAT — https://insankaynaklaritest.duzen.com.tr (gerçek LOGO verisi, `KR-024`) |
| Sürüm | **`v0.3.0-rc.1`** (#399). Sürüm hazırlık PR'ının birleştiği commit'e konur; üretim kodu doğrulama raporu 2.0'ın kapsadığı `104948f` ile aynıdır. Oturumdan önce çalışan sürüm yeniden doğrulanır; forma etiket yazılır |
| İletiler | UAT izin listesi kipinde (`AllowList`, `KR-083`). "İK'ya bildir" e-postası `PRM-PRS-02`'deki İK adresine gider. **Bu adres izin listesinde olmalıdır** |
| Cihazlar | Masaüstü tarayıcı ve en az iki cep telefonu (PKS-08: personel ve İK) |
| Süre | Yaklaşık 2,5 saat: senaryolar 100 dk, kanıt gösterimi ve inceleme 30 dk, teyit maddeleri ve değerlendirme 20 dk |
| Tarih | **08.12.2026 15:00** (`KR-152`; `KR-151`'deki 23–27.11.2026 haftasının, o da `KR-139` (5)'teki 16–20.11.2026 haftasının yerine) |

---

## 4. Giriş ölçütleri

Kabul oturumu ancak aşağıdakilerin tamamı sağlanınca yapılır:

- [x] **G2 "Geliştirme tamam"** kapısı geçti: T1 doğrulama raporu §5, `main` @ `18b7611` (15.11.2026, PR #414)
- [x] G2 kabul adayı için yeniden kaydedildi; doğrulama raporu ve CI kanıt özeti `v0.3.0-rc.1`'i gösteriyor (TEC.9 YAKLAŞIM §2.2 madde 4; #399). 18.11.2026: rapor 2.1; G2'nin koşulu olan KPÖ-PERS-1, 2, 5 yeniden ölçümü hedefi karşıladı
- [x] **İK ön denemesi:** İK, UAT'de sistemi serbestçe denedi; bulgular kayda geçti (TEC.11 YAKLAŞIM §2 adım 1a; #399). 17.11.2026: sorun yok; LOGO geçmişi düzeltmeleri için #432
- [x] **Bilgi İşlem provası:** Her senaryo ekranda bir kez denendi; her beklenen sonuç gereksinimin kabul kriteriyle karşılaştırıldı; örnek kişilerin varlığı sayıyla doğrulandı (#399). 15.11.2026: 13 senaryo; bulgular #423, #424, #425 ve #432 ile kapandı; PKS-01, 03, 05 ve 07 17.11.2026'da UAT'de (`v0.2.0-113-g1eaee8f`) yeniden denendi, sorun yok
- [x] Kabul adayı sürüm **etiketlendi** ve UAT'ye bu etiketten kuruldu; dağıtım kaydında A6 geçti (#399). 18.11.2026: `v0.3.0-rc.1` (`42d62bf`); canlı geri dönüş provasından (A6.1) sonra yeniden kuruldu, A6 yine geçti
- [x] Katılımcılar İK tarafından belirlendi; listede olmayanların adresi ve telefonu UAT izin listesine eklendi. 07.12.2026: 4 e-posta ve 4 telefon eklendi; kapsayıcı `up -d` ile yeniden oluşturuldu, çalışan liste dosyayla aynı (runbook §10.2; değerler yazdırılmadı)
- [x] İK'nın düzeltme talebi e-posta adresi `PRM-PRS-02`'ye girildi (15.11.2026; adres depoya yazılmaz)
- [x] `PRM-PRS-02` adresi **çalışan uygulamanın** izin listesinde: `/health/notifications` yanıtında `correction-notice-recipient` `Healthy`. Ortam dosyasına bakmak yetmez; kapsayıcı dosyayı oluşturulurken okur (#423). `v0.3.0-rc.1` kurulumunda dağıtım sonrası denetim bunu sınar. 18.11.2026: `Healthy` (yalnızca durum alanı okundu). 07.12.2026, liste güncellendikten sonra yine `Healthy`
- [x] Katılımcılara kısa kullanım notu verildi (`T1-kullanim-notu.md`; İK, 07.12.2026)
- [x] Kabul formu hazır: Word taslağı İK belge setinde (A10). Oturumda doldurulan form, `kayitlar/<tarih>-t1-kabul-formu.md` kaydı ve üst verisi temizlenmiş Word kopyası olarak depoya alınır (`KR-107`). 08.12.2026: form oturumda dolduruldu; kayıt ve kopya `kayitlar/2026-12-08-t1-kabul-formu.*` (#481)
- [x] Bilinen açık `[HATA]` kaydı yok veya her biri kabul öncesinde İK'ya bildirildi. 08.12.2026: uygulamayı etkileyen açık `[HATA]` kaydı yoktu; #478–#480 yalnızca `main` CI doğrulamasıyla ilgili
- [x] Dört değişiklik talebinin İK'dan geriye dönük teyidi alındı (#284, #321, #333, #355; 14.11.2026, #387)
- [x] İK, PİN-01 için gizlilik taahhüdü kayıtlarını oturuma getirir. 08.12.2026: 5 aktif rol üyesinin 5'inde taahhüt var (kabul formu §3.1)

---

## 5. Kabul senaryoları (`BP2`)

Her senaryo **katılımcının kendisi tarafından** uygulanır. Bilgi İşlem adım söylemez,
yalnızca gözlemler. Kullanıcı takılırsa gözlem notu düşülür.

### PKS-01 — Personel listesi ve görünüm
**Kim:** İK kullanıcısı · **Cihaz:** Masaüstü
1. "Personel listesi"ni açar. Kartları, sayfa altındaki toplam kayıt sayısını ve "Son senkronizasyon" bilgisini inceler.
2. Sayfalar arasında geçer; sayfa boyutunu değiştirir.
3. Görünümü tabloya çevirir, Ad veya Soyad sütununa göre artan ve azalan sıralar, sonra kart görünümüne döner.
4. Fotoğrafı olmayan bir kişinin kartına bakar.
5. Birden fazla aktif sicili olan bir kişinin kartını açar. "Sicil sırası"na basar, ikinci sicili ilk sıraya taşır ve kaydeder. Listeye dönüp kişinin kartına bakar. Sonra aynı pencerede "Varsayılana dön"e basar (T-15).

**Beklenen:**
- Liste kart ızgarasıyla ve **24 kartla** açılır. Kartta fotoğraf, ad soyad, sicil, şube / birim ve ünvan / görev vardır.
- Yalnızca aktif çalışanlar gelir. Toplam kayıt sayısı ve son senkronizasyon zamanı görünür.
- Liste varsayılan olarak ada göre sıralıdır. Tablo görünümünde Ad ve Soyad sütunları sıralanır; diğer sütunlar sıralanmaz (T-14).
- Fotoğrafı olmayan kişide ad-soyad baş harfleri görünür.
- Çok sicilli kişi listede **bir kez** görünür. Karttaki şube ve birim, esas sicilden gelir ve "X sicil" işareti vardır. Sıra verilmemişse esas sicil, işe giriş tarihi en eski aktif sicildir (T-03).
- Sıra değiştirilince kişi kartının ilk sekmesi ve listedeki kart ilk sıradaki sicili gösterir; kartta "Sıra elle verildi" yazar. Ayrılan sicil pencerede yer almaz. "Varsayılana dön" işe giriş tarihi en eski aktif sicili yeniden esas yapar. Değişiklik "Denetim kayıtları"nda görünür (T-15).

**Kapsadığı gereksinimler:** PG-PERS-07, 09, 13, 16, 17, 23, 35

### PKS-02 — Hızlı arama ve süzgeçler
**Kim:** İK kullanıcısı · **Cihaz:** Masaüstü
1. Hızlı aramada sırayla bir ad, bir soyad, bir sicil numarası ve bir TCKN arar. Adında "I" veya "İ" geçen birini de arar.
2. "Süzgeçler"den bir firma ve **iki şube** seçer, ünvan ve eğitim ekler; "Uygula"ya basar.
3. Kan grubu ve "Fotoğraf: Var/Yok" süzgeçlerini dener.
4. Etiketlerden birini kaldırır, sonra "Temizle" ile hepsini kaldırır.
5. "Çalışma durumu" süzgeciyle ayrılan personeli getirir; en eski ayrılanlardan birini bulur (UAT'de en eski ayrılış 2019).
6. Süzgeç listesinde "Yöneticisi" süzgecini arar.

**Beklenen:**
- Arama dört alanda da sonuç verir; "I/İ" içeren ad bulunur.
- Çoklu seçimde iki şubeden birine uyan kayıtlar gelir; farklı süzgeçler birlikte (VE) uygulanır.
- Seçili süzgeçler etiket olarak görünür; "Temizle" hepsini kaldırır.
- Ayrılan personel süzgeçle görünür. Görünür kalma süresi parametresi (`PRM-PRS-01`) boş olduğu için ayrılış tarihine bakılmaz. 10 yıldan önce ayrılan kişi UAT'de olmadığından bu kısım PKG-12'de gösterilir.
- "Yöneticisi" süzgeci **yoktur**; T2 ile gelecektir.

**Kapsadığı gereksinimler:** PG-PERS-14, 15, 16, 18, 34, 38

### PKS-03 — Kişi kartı
**Kim:** İK kullanıcısı · **Cihaz:** Masaüstü
1. Çok sicilli bir kişinin kartını açar; sekmeler arasında geçer.
2. Genel Bilgiler, İletişim Bilgileri ve Çalışma Hayatı bölümlerini inceler.
3. Önceki soyadı dolu bir kadın personelin kartını açar.
4. Bir sicilin "Tarihçe"sini açar; işe giriş tarihinden sonraki eski bir tarih (2020 öncesi dâhil), T1'in devreye alınmasından sonraki bir geçmiş tarih ve bugünü sorar. Şubesi veya ünvanı değişmiş bir kişinin tarihçesine de bakar (T-16).
5. LOGO'dan gelen bir alanı (ör. telefon) değiştirmeyi dener. Fotoğraf yükleme seçeneği arar.

**Beklenen:**
- Her sicil bir sekmedir; sekme başlığında sicil numarası ve durumu yazar.
- Sayılan alanların hepsi görünür. Yaş ve kıdem süresi hesaplanmış gösterilir. Kıdem "XX Yıl YY Ay ZZ Gün" biçimindedir; bir yılı dolmamışsa yıl yazmaz.
- Ünvanı boş kayıtta alan boş görünür. Kayıtlı olmayan iletişim alanında "Kayıtlı değil" yazar.
- Önceki soyadı yalnızca kadın personelde ve LOGO'da doluysa görünür.
- Tam TCKN görünür; adres ve kan grubu görünür.
- "Çalışma şekli" alanı **yoktur** (T-01).
- Tarihçe dönemleri gösterir; firma da tarih aralıklıdır (T-02). Geçmiş bir tarih için o tarihteki firma, şube, birim ve görev gelir. Tarihçe işe giriş tarihinden başlar; firma, şube, birim ve ünvan devreye alma öncesi ve sonrası ayrımı olmadan LOGO görevlendirme geçmişindendir. Yalnızca değişiklik ayrı dönem olarak görünür. LOGO'da ünvan kaydı olmayan dönemde (2020 öncesi) ünvan yerine "LOGO'da kayıt yok" yazar. İşe giriş tarihinden önceki tarih için "Bu tarih için kayıt yok" yazar (T-10, T-16).
- LOGO'dan gelen alanlarda düzenleme denetimi yoktur; fotoğraf yükleme seçeneği yoktur.

**Kapsadığı gereksinimler:** PG-PERS-03, 09, 11, 12, 19, 20, 21, 22, 23, 31, 36

### PKS-04 — HRMS'te girilen bilgiler: görev, evlilik bilgisi, acil durum kişisi
**Kim:** İK kullanıcısı · **Cihaz:** Masaüstü
1. Bir kişinin bir siciline görev atar; seçenekleri inceler. Başlangıç tarihi olarak işe girişten önceki bir günü dener.
2. Görevi değiştirir; tarihçede önceki görevi bulur ve ilk görevin başlangıcı ile değişiklik arasındaki bir tarihi sorar. İki sicilli bir kişide her sicile ayrı görev atar.
3. Medeni hâli Evli olan bir kişiye evlilik tarihi ve evlilik yardımı bilgisi girer. Medeni hâli Bekar olan bir kişide bu bölüme bakar.
4. Bir kişiye **iki** acil durum kişisi girer; yakınlığı listeden seçer; birini değiştirir.
5. "Profilim"de **kendi** acil durum kişisini girer (T-08).

**Beklenen:**
- Görev seçenekleri referans veri tanımlarından gelir. İşe girişten önceki tarih anlaşılır bir iletiyle reddedilir.
- Görev değişince önceki görev tarih aralığıyla korunur; aradaki tarih sorulduğunda o tarihteki (önceki) görev gelir. Her sicilin görevi ayrıdır.
- Evlilik bilgisi yalnızca Evli kişide girilebilir; Evli olmayan kişide girilemez. Bilgisi girilmiş ama medeni hâli sonradan Bekar'a dönmüş kişide bilgi görünmeye devam eder ve neden değiştirilemeyeceği yazar (provada böyle bir kişi varsa gösterilir).
- Bir kişiye iki acil durum kişisi girilebilir; yakınlık referans veriden seçilir (T-06).
- Giriş izni olan kullanıcı kendi acil durum kişisini girebilir (T-08).

**Kapsadığı gereksinimler:** PG-PERS-12, 19, 43, 44

### PKS-05 — Referans veri
**Kim:** İK kullanıcısı · **Cihaz:** Masaüstü
1. "Referans veri"de yeni bir görev tanımı ekler; PKS-04'teki görev seçeneklerinde arar.
2. Bir ünvan kodunun karşılığını değiştirir; o ünvandaki bir kişinin kartını menüden yeniden açar; değeri geri alır ve kartı yeniden açar.
3. Yeni bir yakınlık tanımı ekler ve pasife alır. Pasifken bir kişiye acil durum kişisi eklerken "Yakınlık" listesine bakar. Tanımı yeniden aktif eder ve listeye tekrar bakar.

**Beklenen:**
- Yeni tanım kod değişikliği olmadan seçilebilir.
- Ünvan karşılığı değişince kart da hemen değişir (#419); geri alınınca eski ad döner.
- Pasif tanım yeni girişte seçilemez; yeniden aktif edilince seçilebilir (T-07).

**Kapsadığı gereksinimler:** PG-PERS-21, 43

### PKS-06 — Personelin kendi profili
**Kim:** Personel 1 · **Cihaz:** Masaüstü
1. Giriş yapar; menüyü inceler; "Profilim"i açar.
2. Kendi bilgilerini inceler: TCKN, adres, kan grubu, acil durum kişileri, evlilik bilgisi.
3. Acil durum kişisini değiştirmeyi dener.
4. Bilgi İşlem'in verdiği başka bir kişinin kart adresini tarayıcıya yazar. Personel listesinin adresini yazar.

**Beklenen:**
- Rolü olmayan personel kendi kartını görür; "Personel listesi" menüsü yoktur.
- TCKN maskelidir. Adres ve kan grubu görünür. İK'nın girdiği acil durum kişileri görünür ama değiştirilemez. Evlilik bilgisi **görünmez**.
- Başka kişinin kartında "Kişi bulunamadı" görünür; kartın hiçbir bilgisi görünmez. Liste adresi Profilim'e döner.

**Kapsadığı gereksinimler:** PG-PERS-19, 20, 25, 26, 27, 31, 35, 36, 44

### PKS-07 — "İK'ya bildir"
**Kim:** Personel 1, ardından İK kullanıcısı ve Bilgi İşlem · **Cihaz:** Masaüstü
1. Personel 1, Profilim'de "İK'ya bildir"e basar; telefon alanını seçer, doğru değeri yazar, gönderir.
2. Aynı alan için ikinci bir bildirim göndermeyi dener.
3. İK kullanıcısı bildirim zilini açar ve bildirimden "Düzeltme talepleri"ne gider. Bilgi İşlem kendi hesabının zilini gösterir. İK, `PRM-PRS-02` adresine gelen e-postayı kontrol eder.
4. İK, bildirimden açılan "Bildirimden gelen talep" kutusunda (veya listede) talebi inceler ve "Tamamlandı olarak kapat"a basar.

**Beklenen:**
- Bildirilebilen alanlar: telefon, e-posta, adres, eğitim, medeni hâl, kan grubu.
- Aynı alan için açık talep varken o alan seçilemez; listede pasiftir ve yanında "İK'da bekleyen talebiniz var" yazar.
- Uygulama içi bildirim İK **ve Sistem Yöneticisi** rolündeki herkese gider (T-04). E-posta parametredeki İK adresine gelir. E-postada kişinin adı ve önerilen değer yoktur, yalnızca bağlantı vardır.
- Talep "Yeni" süzgecinde görünür. Kapanınca satırda "Tamamlandı" yazar ve önerilen değer silinir ("Talep kapatıldığı için silindi").

**Kapsadığı gereksinimler:** PG-PERS-37

### PKS-08 — Telefon
**Kim:** Personel 2 ve İK kullanıcısı · **Cihaz:** Cep telefonu
1. Personel 2 telefondan giriş yapar; Profilim'i açar; "İK'ya bildir" formunu açar ve kapatır.
2. İK kullanıcısı telefondan personel listesini açar; süzgeç panelini açar, bir süzgeç uygular; bir kartı açar.

**Beklenen:**
- Liste, kart, Profilim ve "İK'ya bildir" ekranlarında sayfa yana kaymaz. Düğmeler parmakla rahatça dokunulacak boyuttadır. (Kartın tarihçe penceresindeki tablolar kendi içinde yana kayabilir; gereksinim bu pencereyi kapsamaz.)
- Liste telefonda kart görünümüyle açılır; görünüm seçimi sunulmaz (T-13).
- "Süzgeçler" düğmesi ekranı kaplayan bir panel açar.

**Kapsadığı gereksinimler:** PG-PERS-40

### PKS-09 — Dışa aktarma
**Kim:** İK kullanıcısı · **Cihaz:** Masaüstü
1. PKS-02'deki gibi süzülmüş listede "Dışa aktar"a basar; alanları seçer; Excel'e aktarır.
2. Aynı listeyi fotoğraf alanını seçerek PDF'e aktarır.
3. Dosyaları açar: satırları, sütunları ve ilk sayfadaki süzgeç özetini inceler.

**Beklenen:**
- Alanlar seçilebilir. Excel'de seçilen alanlar düz liste olarak, PDF'te fotoğraflı gelir.
- Her satır bir kişidir; istihdam alanları esas sicilden gelir (T-12). Sırası elle verilmiş kişide bu, ilk sıradaki sicildir (T-15).
- Aktarım "Denetim kayıtları"nda görünür (PKS-12).

**Kapsadığı gereksinimler:** PG-PERS-30, 42

### PKS-10 — Veri kalitesi raporu
**Kim:** İK kullanıcısı · **Cihaz:** Masaüstü
1. "Veri kalitesi"ni açar; uyarıları türe göre süzer: TCKN yok, ünvanı boş, görevi boş.
2. "Üye olamayacak kişiler" bölümünü inceler.
3. Raporu Excel'e aktarır.
4. "TCKN yok" uyarısındaki bir sicil kodunu personel listesinin hızlı aramasında arar.

**Beklenen:**
- Uyarılar sicil koduyla listelenir. TCKN'si olmayan LOGO kartı uyarıdadır, personel listesinde yoktur (aramada bulunmaz).
- Ünvanı veya görevi boş kayıtlar görünür. Üye olamayacak kişiler ayrı başlık altındadır.
- Raporda ve dosyada TCKN, e-posta ve telefon yer almaz (T-12).

**Kapsadığı gereksinimler:** PG-PERS-10, 32, 33

### PKS-11 — Senkronizasyon
**Kim:** İK kullanıcısı · **Cihaz:** Masaüstü
1. "Senkronizasyon" ekranında son çalışmaları inceler.
2. "Şimdi senkronize et"e basar; sonucu bekler.

**Beklenen:**
- Çalışmalar yaklaşık 15 dakika arayla listelenir. Her çalışmada okunan, eklenen, güncellenen ve uyarı üreten kayıt sayıları görünür.
- Elle tetiklenen çalışma birkaç saniyede biter; sonucu ekranda görünür.
- Personel listesindeki "Son senkronizasyon" bilgisi güncellenir.

**Kapsadığı gereksinimler:** PG-PERS-04, 05, 06, 07

### PKS-12 — Denetim kayıtları
**Kim:** İK kullanıcısı (Bilgi İşlem gösterir) · **Cihaz:** Masaüstü
1. "Denetim kayıtları"nı açar; türe göre süzer.
2. PKS-03'te açılan kartın erişim kaydını, kan grubu görüntüleme kaydını, PKS-04'teki değişiklikleri ve PKS-09'daki dışa aktarmayı bulur; birinin ayrıntısını açar.
3. Personel 1'in PKS-06'da kendi kartını görüntülediği kaydı bulur.

**Beklenen:**
- Kim, kimin verisini, ne zaman gördü; kim neyi değiştirdi; kim hangi süzgeçle kaç kayıt aktardı: hepsi kayıtlıdır.
- Kişinin kendi kartını görmesi de kayıtlıdır.
- Ekranda kayıtları değiştirme veya silme seçeneği yoktur.

**Kapsadığı gereksinimler:** PG-PERS-19, 28, 30, 36, 43, 44

### PKS-13 — Sistem yönetimi
**Kim:** Bilgi İşlem (İK izler) · **Cihaz:** Masaüstü
1. "Sistem parametreleri"nde varsayılan sayfa boyutunu (`PRM-GRN-02`) 12 yapar. 1 dakika bekler, personel listesini **menüden** açar (adreste önceki sayfa boyutu kalmasın), sonra değeri 24'e geri alır.
2. Ayrılan personelin görünür kalma süresine (`PRM-PRS-01`) 1 yıl girer; 1 dakika sonra PKS-02'deki eski ayrılan kişinin listeden çıktığını gösterir; değeri boşaltır.
3. Personel verisinin saklama süresini (`PRM-KVK-03`) ve senkronizasyon periyodunu (`PRM-ENT-07`) gösterir. Saklama süresini değiştirir, geri alır. Değişikliğin denetim kayıtlarında görünür olduğunu gösterir.
4. "Özel nitelikli veri şifrelemesi" bölümünü gösterir. İK kullanıcısı aynı ekranda bu bölümü görmediğini teyit eder (T-09).

**Beklenen:**
- Her değişiklik kod değişikliği olmadan, en geç 1 dakikada etkili olur (parametreler sunucuda 1 dakika önbellekte tutulur).
- Saklama süresine göre hiçbir kayıt silinmez; imha Y2 ile gelecektir.

**Kapsadığı gereksinimler:** PG-PERS-04, 17, 38, 45

---

## 6. Kanıt gösterimi (Bilgi İşlem gösterir, İK inceler)

Aşağıdaki davranışlar ekrandan denenemez. Her satır nedenini yazar (TEC.11 YAKLAŞIM §3).
Kanıtlar T1 doğrulama raporunda (`TEC.9-dogrulama/raporlar/2026-11-15-t1-dogrulama-raporu.md`)
ve testlerdedir.

| # | Gösterilen | Neden ekrandan değil | Gereksinim | Kanıt |
|---|---|---|---|---|
| PKG-01 | LOGO erişilemezken liste, kart ve Profilim açılır | UAT'de LOGO bağlantısı kesilemez (gerçek bordro sistemi) | PG-PERS-01 | `PersonnelLogoIndependenceApiTests` |
| PKG-02 | LOGO'ya yazma denemesi reddedilir; her çalışmadan önce oturumun yazma yetkisi denetlenir | LOGO'ya yazma denemesi yapılmaz (`KR-003`) | PG-PERS-02 | `LogoReadOnlyAccessTests`; UAT çalışma kayıtları |
| PKG-03 | Şema sapmasında çalışma durur; rol üyelerine uygulama içi bildirim ve e-posta gider (T-05) | LOGO şeması değiştirilemez | PG-PERS-08 | `LogoReadOnlyAccessTests`, `PersonnelSyncServiceTests`, `PersonnelSyncAlertsTests` |
| PKG-04 | Kapsam dışı kişinin kimliğiyle yapılan API isteği, olmayan kayıtla **aynı** `404`'ü alır | Ekrandaki "Kişi bulunamadı" (PKS-06) API yanıtını göstermez | PG-PERS-26, 27 | `PersonCardApiTests`, `EmploymentHistoryApiTests`, `EmergencyContactsApiTests` |
| PKG-05 | Görüntüleme izni dışa aktarma hakkı vermez | T1'de görüntüleyip dışa aktaramayan bir rol yok; rol ekranı T4'te gelir | PG-PERS-29 | `PersonExportApiTests` |
| PKG-06 | Din ve sağlık okunmaz. Kan grubu veritabanında şifrelidir: şifreli değerler anahtar kimliğiyle sayılır, değer gösterilmez. Erişim kaydı değiştirilemez | Veritabanı ve senkronizasyonun okuduğu alan listesi ekranda yok | PG-PERS-36 | `LogoFieldScopeTests`, `PersonalDataProtectorTests`, `AccessLogTests`, `AuditImmutabilityTests` |
| PKG-07 | Liste, kart ve kan grubu süzgeçli liste 20 kullanıcıda p95 < 2 sn. KPÖ setinin toplantı taslağından farkı (T-11) | Yük testi ayrı yığında yapılır | PG-PERS-39 | Performans ölçüm raporu (`2026-11-10-t1-performans-olcumu.md`) |
| PKG-08 | Fotoğrafı değişmeyen kişide fotoğraf yeniden aktarılmaz; çalışmalar 2 dakikanın altında | Çalışma içi adım ekranda görünmez | PG-PERS-41 | `PersonnelPhotoSynchronizerTests`; performans raporu §4 |
| PKG-09 | Adres, kan grubu, acil durum kişisi, evlilik bilgisi ve tam TCKN, göremeyen kullanıcının **API yanıtında da** yoktur; bu alanlar ona süzgeç, sıralama ve dışa aktarma seçeneği olarak da sunulmaz (SYG-PERS-052) | Ekran yalnızca gösterilmediğini kanıtlar. Oturumdaki İK kullanıcısı bütün alanları görür; alanları göremeyip dışa aktarabilen rol T1'de yok (PKG-05) | PG-PERS-14, 19, 20, 31, 36, 42, 44 | `PersonFieldVisibilityTests`, `PersonCardApiTests`, `PersonExportApiTests`, `MarriageApiTests`, `EmergencyContactsApiTests` |
| PKG-10 | Yaş doğum gününde kendiliğinden artar; 29 Şubat doğumlu kişi 1 Mart'ta | Ertesi gün beklenemez | PG-PERS-22 | `SeniorityAndAgeTests` |
| PKG-11 | Doğrudan ast kapsamı T2 ile gelir; T1 geçiş kuralını uygular. Kapsam modeli T2'nin eklemesine hazırdır | İşlev T2 Organizasyon Yönetimi'yle gelecek (AN-11) | PG-PERS-24 | SYG-PERS-050; **T2 kabulünde senaryo olarak denenir** |
| PKG-12 | Görünür kalma süresi boşken 10 yıldan önce ayrılan kişi listede ve kartta görünür; 10 yıl girilince görünmez, 15 yıl girilince yeniden görünür | UAT'de 10 yıldan önce ayrılmış kişi yok; en eski ayrılış 2019 (§2 sayım). Ekranda PKS-02 ve PKS-13 ile 1 yıl üzerinden gösterilir | PG-PERS-38 | `PersonListApiTests` (#420) |

### 6.1 İnceleme

| # | İncelenen | Yöntem | Gereksinim |
|---|---|---|---|
| PİN-01 | Kan grubunu görme izni taşıyan rollerin aktif üyeleri ↔ İK'daki gizlilik taahhüdü kayıtları | Rol üyeleri UAT'den ekranda listelenir; İK her üye için taahhüt kaydını gösterir. Sonuç yalnızca **sayı ve sonuç** olarak doğrulama raporu §4.4'e ve kabul formuna yazılır; kişi adı depoya girmez. Ön sayım (15.11.2026): iki rolde 5 aktif hesap | PG-PERS-36 (SYG-PERS-065) |

### 6.2 İK'nın teyit edeceği maddeler

**Değişiklik talepleri (T-01…T-09, T-15, T-16).** Onaylı gereksinimler T1 geliştirmesi sırasında dokuz
talepte, Bilgi İşlem provasından sonra iki talepte daha değişti (onaylayan rol kaydı:
`TEC.2-paydas-ihtiyac-ve-gereksinimleri/kayitlar/2026-11-14-t1-degisiklik-talebi-onay-kaydi.md`).
Talepler kabulde senaryoda gösterilir; İK yeni davranışı teyit eder.

| # | Değişiklik | Onay | Gösterildiği yer |
|---|---|---|---|
| T-01 | Çalışma şekli kapsamdan çıkarıldı (PG-PERS-12) | İK, 22.10.2026 | PKS-03 |
| T-02 | Firma da tarih aralıklı tutulur (PG-PERS-12) | İK, 24.10.2026 | PKS-03 |
| T-03 | Çok sicilli kişide esas sicil: sıra verilmemişse işe giriş tarihi en eski **aktif** sicil; liste ve kart onun şube ve birimini gösterir (`KR-130`; elle sıra T-15) | Bilgi İşlem 03.11; İK geriye dönük 14.11.2026 | PKS-01, PKS-09 |
| T-04 | Düzeltme talebi bildirimi Sistem Yöneticisine de gider (PG-PERS-37) | Bilgi İşlem 04.11; İK geriye dönük 14.11.2026 | PKS-07 |
| T-05 | Senkronizasyon uyarısı uygulama içine ek olarak e-postayla da gider (SYG-PERS-012) | Bilgi İşlem, 05.11.2026 | PKG-03 |
| T-06 | Acil durum kişisinin yakınlığı serbest metin değil, referans veriden seçilir (SYG-PERS-043) | Bilgi İşlem, 05.11.2026 | PKS-04, PKS-05 |
| T-07 | Pasif referans tanımı yeniden aktif edilebilir (SYG-PERS-072) | Bilgi İşlem, 06.11.2026 | PKS-05 |
| T-08 | Giriş izni olan kullanıcı kendi görevini ve acil durum kişilerini girebilir (PG-PERS-44) | Bilgi İşlem 06.11; İK geriye dönük 14.11.2026 | PKS-04 |
| T-09 | Özel nitelikli verinin yeniden şifrelenmesi yalnızca Sistem Yöneticisinde; İK rolünde yok (`KR-138`) | Bilgi İşlem, 08.11.2026 | PKS-13 |
| T-15 | Çok sicilli kişide İK aktif sicillerin sırasını kişi bazında değiştirir; ilk sıradaki sicil esas sicildir, "Varsayılana dön" T-03'teki kurala döndürür (PG-PERS-09, `KR-146`, #424) | İK, 16.11.2026 (kabulden önce yapılması istendi) | PKS-01, PKS-09 |
| T-16 | Tarihçe işe giriş tarihinden başlar ve tamamen LOGO görevlendirme geçmişini yansıtır; aktif ve ayrılmış tüm sicillerde. LOGO'da geçmişe yönelik yapılan düzeltme bir sonraki senkronizasyonda tarihçeye gelir. Yalnızca değişiklik ayrı dönemdir; 2020 öncesi ünvan "LOGO'da kayıt yok" (PG-PERS-12, `KR-147`, `KR-148`; #425, #432) | İK, 16.11.2026 (kapsam değişikliği dâhil; kabulden önce yapılması istendi); #432 İK, 17.11.2026 | PKS-03 |

**Bilgi İşlem'in yorumları (T-10…T-14).** Onaylı gereksinimler bu noktalarda ayrıntı
vermiyordu; yorum SYG-PERS §6'dadır. İK farklı karar verirse değişiklik kabul öncesinde veya
iş listesinde ele alınır.

| # | Konu | Bilgi İşlem'in yorumu | Gösterildiği yer | Kaynak |
|---|---|---|---|---|
| T-10 | "Geçen yıl hangi şubedeydi?" | Kişi bazında işe giriş tarihinden itibaren yanıtlanır; firma, şube, birim ve ünvan dönemleri LOGO görevlendirme geçmişindendir (T-16). Statü ve SGK meslek geçmişi LOGO'da yoktur; yalnızca güncel değer tutulur, tarihçe bunları göstermez. "Bir tarihte bir şubede kimler vardı" listesi gereksinimde yoktur; raporlama modülüne kalır | PKS-03 | PG-PERS-12; AN-03 |
| T-11 | Performans ölçütleri | 19.10.2026 toplantı taslağındaki iki ölçüt değişti. Telefon kullanılabilirliği ölçüt olmaktan çıktı ama her PR'da sınanıyor (PKS-08). "İK'ya bildir" e-postasının ulaşma süresi düştü, çünkü süre kurum e-posta sunucusuna bağlı. Yerine fotoğraf özeti maliyeti ve kan grubu süzgeçli liste ölçüldü | PKG-07 | AN-30 |
| T-12 | Dışa aktarma ve veri kalitesi raporunun içeriği | Dışa aktarmada her satır bir kişidir; istihdam alanları esas sicilden gelir. Tam TCKN'yi göremeyen kullanıcının dosyasında TCKN maskelidir. Fotoğraf yalnızca PDF'e aktarılır. Veri kalitesi raporunda ve dosyasında TCKN, e-posta ve telefon yer almaz; İK kaydı LOGO'da sicil koduyla bulur | PKS-09, PKS-10 | AN-21, AN-22 |
| T-13 | "Telefon" nedir? | 600 pikselden dar ekran. Liste orada kart görünümüyle açılır, tablo seçilemez. Dokunma hedefleri yalnızca dokunmatik ekranda büyür | PKS-08 | AN-28 |
| T-14 | Tablo görünümünde sıralama | Liste ada göre sıralı açılır. Tabloda Ad ve Soyad sütunlarına göre sıralanır; sicil, şube, birim ve ünvan sütunlarında sıralama yoktur. İK isterse iş listesine alınır | PKS-01 | PG-PERS-13; AN-31 (#420) |

---

## 7. Kapsam kontrolü

45 gereksinimin her biri en az bir senaryoya, kanıt gösterimine veya incelemeye bağlıdır.
Eşleme, kabulden sonra izlenebilirlik matrisinin "Kabul" sütununa yazılır.

| Gereksinim | Öncelik | Senaryo / kanıt |
|---|---|---|
| PG-PERS-01 | Zorunlu | PKG-01 |
| PG-PERS-02 | Zorunlu | PKG-02 |
| PG-PERS-03 | Zorunlu | PKS-03 |
| PG-PERS-04 | Zorunlu | PKS-11, PKS-13 |
| PG-PERS-05 | Zorunlu | PKS-11 |
| PG-PERS-06 | Zorunlu | PKS-11 |
| PG-PERS-07 | Olmalı | PKS-01, PKS-11 |
| PG-PERS-08 | Zorunlu | PKG-03 |
| PG-PERS-09 | Zorunlu | PKS-01, PKS-03 |
| PG-PERS-10 | Zorunlu | PKS-10 |
| PG-PERS-11 | Zorunlu | PKS-03 |
| PG-PERS-12 | Zorunlu | PKS-03, PKS-04 |
| PG-PERS-13 | Zorunlu | PKS-01 |
| PG-PERS-14 | Zorunlu | PKS-02, PKG-09 |
| PG-PERS-15 | Olmalı | PKS-02 |
| PG-PERS-16 | Olmalı | PKS-01, PKS-02 |
| PG-PERS-17 | Zorunlu | PKS-01, PKS-13 |
| PG-PERS-18 | Olmalı | PKS-02 |
| PG-PERS-19 | Zorunlu | PKS-03, PKS-04, PKS-06, PKS-12, PKG-09 |
| PG-PERS-20 | Zorunlu | PKS-03, PKS-06, PKG-09 |
| PG-PERS-21 | Zorunlu | PKS-03, PKS-05 |
| PG-PERS-22 | Zorunlu | PKS-03, PKG-10 |
| PG-PERS-23 | Olmalı | PKS-01, PKS-03 |
| PG-PERS-24 | Zorunlu | PKG-11 (T2'de senaryo) |
| PG-PERS-25 | Zorunlu | PKS-06 |
| PG-PERS-26 | Zorunlu | PKS-06, PKG-04 |
| PG-PERS-27 | Zorunlu | PKS-06, PKG-04 |
| PG-PERS-28 | Zorunlu | PKS-12 |
| PG-PERS-29 | Zorunlu | PKG-05 |
| PG-PERS-30 | Zorunlu | PKS-09, PKS-12 |
| PG-PERS-31 | Olmalı | PKS-03, PKS-06, PKG-09 |
| PG-PERS-32 | Zorunlu | PKS-10 |
| PG-PERS-33 | Olmalı | PKS-10 |
| PG-PERS-34 | Zorunlu | PKS-02 (süzgeç yok; T2'de senaryo) |
| PG-PERS-35 | Zorunlu | PKS-01, PKS-06 |
| PG-PERS-36 | Zorunlu | PKS-03, PKS-06, PKS-12, PKG-06, PKG-09, PİN-01 |
| PG-PERS-37 | Zorunlu | PKS-07 |
| PG-PERS-38 | Zorunlu | PKS-02, PKS-13, PKG-12 |
| PG-PERS-39 | Olmalı | PKG-07 |
| PG-PERS-40 | Zorunlu | PKS-08 |
| PG-PERS-41 | Olmalı | PKG-08 |
| PG-PERS-42 | Zorunlu | PKS-09, PKG-09 |
| PG-PERS-43 | Zorunlu | PKS-04, PKS-05, PKS-12 |
| PG-PERS-44 | Zorunlu | PKS-04, PKS-06, PKS-12, PKG-09 |
| PG-PERS-45 | Zorunlu | PKS-13 |

**Yalnızca kanıt gösterimiyle kabul edilecekler:** 7 gereksinim (01, 02, 08, 24, 29, 39, 41).
Nedenleri §6'dadır. 11 gereksinim (14, 19, 20, 22, 26, 27, 31, 36, 38, 42, 44) hem senaryoda hem kanıt gösteriminde yer alır. PG-PERS-24 ve 34'ün işlevi T2 ile gelir
(TEC.11 YAKLAŞIM §3): T1'de bugünkü davranış kabul edilir, matrise "T2 kabulünde senaryo
olarak yeniden denenir" notu düşülür.

---

## 8. Kabul ölçütü ve karar (G3)

- **Kabul:** Zorunlu gereksinimlerin tamamı karşılanır ve PİN-01 uygundur.
- **Koşullu kabul:** Karşılanmayan bir Zorunlu gereksinim veya uygun çıkmayan PİN-01 için İK gerekçeli koşul ve tarih belirler.
- **Ret:** Koşul belirlenemiyorsa.
- **"Olmalı" gereksinimler (07, 15, 16, 18, 23, 31, 33, 39, 41):** Karşılanmayanlar forma yazılır ve iş listesine alınır.
- **T-01…T-16:** İK her biri için "Uygun" veya "Değiştirilsin" yazar. "Değiştirilsin" denen madde için değişiklik talebi açılır; İK kabulü bu talebe bağlayıp bağlamayacağını formda belirtir.

Karar `docs/sablonlar/kabul-formu.md` şablonuyla kayda geçer. Formda şunlar yer alır:
- sürüm etiketi;
- PİN-01 sonucu (yalnızca sayı);
- PG-PERS-24 ve 34'ün T2'ye kaldığının gösterildiği;
- T-01…T-16 için İK'nın kararı.

---

## 9. Kabul sırasında bulunan sorunlar

Her sorun bir `[HATA]` issue'su olur ve şunları taşır: senaryo kimliği (örn. PKS-04), adımlar,
beklenen ve görülen. Kişisel veri issue'ya yazılmaz; gerekirse ekran görüntüsünde kişisel veri
görünmez kılınır. UAT gerçek veriyle çalıştığı için ekran görüntüsü yalnızca gerektiğinde alınır.

Kabul kararından önce düzeltilmesi gerekenler İK ile birlikte belirlenir.

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-11-15 | 0.1 | İlk taslak: 13 senaryo, 11 kanıt gösterimi, PİN-01, teyit maddeleri T-01…T-13; 45 gereksinimin kapsamı (#398) | Bilgi İşlem |
| 2026-11-15 | 0.2 | Plan–kod–gereksinim karşılaştırması (#399): PKS-01 sıralama Ad/Soyad; PKS-03/04 geçmiş tarih sorgusu; PKS-05 kartın hemen değişmesi (#419) ve pasif tanımın gözlenmesi; PKS-07 talep kutusu, pasif alan ve önerilen değerin silinmesi; PKS-08 yana kaydırma kapsamı ve süzgeç paneli; PKS-09'daki görünürlük maddesi PKG-09'a; PKS-10 arama adımı; PKS-13 bir dakikalık önbellek. PKG-12 (10 yıl, #420), T-14 (sıralama, AN-31). §2 örnek kişi sayımı; §4 `PRM-PRS-02` girildi. §2 İK kullanıcısının görevleri ve §7 notu düzeltildi | Bilgi İşlem |
| 2026-11-16 | 0.3 | Bilgi İşlem provasının sonucu (durum satırı); §4: `PRM-PRS-02` maddesi ikiye ayrıldı, izin listesi çalışan uygulamanın sağlık ucuyla doğrulanır (#423) | Bilgi İşlem |
| 2026-11-16 | 0.4 | Değişiklik talebi #424 (İK onayı 16.11.2026): T-15; PKS-01 5. adım ve beklenenler, PKS-09 esas sicil notu; T-03 metni sırası verilmemiş kişiye daraltıldı | Bilgi İşlem |
| 2026-11-16 | 0.5 | Değişiklik talebi #425 (İK onayı 16.11.2026, kapsam değişikliği dâhil): T-16; PKS-03 4. adım ve beklenen; T-10 yorumu güncellendi | Bilgi İşlem |
| 2026-11-17 | 0.6 | İK ön denemesi yapıldı (17.11.2026); değişiklik talebi #432 (İK onayı 17.11.2026): T-16 genişledi (LOGO düzeltmeleri yansır), PKS-03 beklenen ve T-10 yorumu güncellendi | Bilgi İşlem |
| 2026-11-17 | 0.7 | Bilgi İşlem provası tamamlandı: bulgular kapandı; PKS-01, 03, 05 ve 07 UAT'de (`v0.2.0-113-g1eaee8f`) yeniden denendi (durum satırı, §4) | Bilgi İşlem |
| 2026-11-18 | 0.8 | §3 sürüm satırı: `v0.3.0-rc.1` sürüm hazırlığı (sürüm kontrol listesi A1; #399) | Bilgi İşlem |
| 2026-11-18 | 0.9 | §4: G2 kabul adayı için yeniden kaydedildi (rapor 2.1); aday etiketten kuruldu ve A6 geçti; `PRM-PRS-02` çalışan uygulamada `Healthy` (#399) | Bilgi İşlem |
| 2026-11-20 | 0.10 | §3 hafta 23–27.11.2026 (`KR-151`): İK oturumu 16–20.11.2026 haftasında yapamıyor; durum satırı: belgeler İK'ya gönderildi, randevu istendi (#458) | Bilgi İşlem |
| 2026-12-07 | 0.11 | §3 tarih 08.12.2026 15:00 (`KR-152`); §4 katılımcılar ve izin listesi, kullanım notu işaretlendi; `PRM-PRS-02` liste değişikliğinden sonra yine `Healthy`; durum satırı (#475) | Bilgi İşlem |
| 2026-12-08 | 0.12 | Uygulandı: kabul oturumu 08.12.2026, karar Kabul (`KR-153`); §4 kalan üç ölçüt işaretlendi; kayıt ve rapor bağlantıları (#481) | Bilgi İşlem |
