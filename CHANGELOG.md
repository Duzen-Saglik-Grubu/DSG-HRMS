# Değişiklik Günlüğü

Bu dosya, DSG-HRMS'in sürüm geçmişini tutar.
Biçim [Keep a Changelog](https://keepachangelog.com/tr/1.1.0/) yaklaşımına,
sürümleme [Semantic Versioning](https://semver.org/lang/tr/) kurallarına dayanır.

**Sürüm türleri:** `Eklendi` · `Değiştirildi` · `Kullanımdan kaldırıldı` ·
`Kaldırıldı` · `Düzeltildi` · `Güvenlik`

> Her kabul edilen modül bir **MINOR sürüm** ve bir **baseline** üretir (MAN.5, `KR-097`).
> Kabule sunulan sürüm `-rc.N` ön sürüm etiketi alır; İK kabulünden sonra aynı commit
> ön eksiz etiketlenir. Sürüm etiketi, kabul formunun atıf yaptığı konfigürasyon öğesidir.

---

## [Yayımlanmamış]

### Güvenlik
- **Microsoft.Bcl.Cryptography 10.0.16'ya sabitlendi (#500).** 10.12.2026'da yayımlanan yüksek önemli hizmet engelleme açığı (CVE-2026-128145, GHSA-jhxf-6qff-p2jg) kapatıldı. Paket doğrudan kullanılmıyor; JWT doğrulaması üzerinden 10.0.2 sürümüyle geliyordu. Davranış değişmedi.
- **CI her sabah `main`'de zamanlanmış çalışır (#500).** Kodla ilgisiz yeni güvenlik duyuruları, ilgisiz bir birleştirmeyi beklemeden mesai başlamadan kayda geçer (ADR-0011 §6 B7).
- **react-router 8.5.3'e yükseltildi (#473).** 01.12.2026'da yayımlanan üç duyuru kapatıldı: iki yüksek önemli (GHSA-2rq8-3rm6-2w8f, GHSA-qhgm-jj2j-75wj) ve bir orta önemli (GHSA-mjj8-rxh9-q8f5). Uygulama yönlendiriciyi istemci tarafında kullandığından açıklar doğrudan tetiklenmiyordu. Ekran davranışı değişmedi. Geliştirme aracı eslint üzerinden gelen `cross-spawn` de kritik önemli açık (GHSA-ghv9-86vm-4v8m) nedeniyle 7.1.2'ye yükseltildi.
- **picomatch istisnası kaldırıldı (#443, `KR-149`).** GitHub, 17.11.2026'da yayımlanan GHSA-fc5q-39xc-vjpf duyurusunu 18.11.2026'da geri çekti; npm denetimi artık raporlamıyor. Kapı, rapordan kalkan duyurunun istisnasını "bayat" sayarak `main`'i düşürdü. Süreli istisna listesi boş; ön yüz bağımlılık kapısında orta ve üstü açık yok.

### Değiştirildi
- **Bildirim sağlık ucu çalışan izin listesini özetler (#477).** `/health/notifications` yanıtındaki `allow-list` kontrolü uygulamanın gönderim kipini, izin listesindeki alıcı sayısını ve listenin 12 haneli özetini yayımlar; adres ve telefon yazılmaz. `docker/verify-uat.sh` bu özeti ortam dosyasındaki listenin özetiyle karşılaştırır. Böylece 07.12.2026'daki gibi `docker restart` sonrasında eski listeyle çalışan uygulama doğrulamada yakalanır. Senaryo CI'da yerel kipte sınanır. Runbook §4, §10.2, §10.3.
- **UAT doğrulaması (A6) kurulumdan bağımsız bir komut oldu (#490).** `docker/verify-uat.sh`, kurulum betiğinin sonunda çalışan doğrulamanın aynısını kurulum dışında da yapar. Sunucuda elle yapılan her işlemin (yeniden başlatma, ortam dosyası değişikliği, sertifika yenilemesi) son adımıdır; `--record` ile dağıtım kaydına "(doğrulama)" satırı yazar. Yeni kontroller şunlar: çalışan izin listesi ortam dosyasıyla aynı mı (#477), sunulan sertifika certbot'un aldığıyla aynı mı, yenileme yapılandırmasında kanca var mı, bekleyen yeniden başlatma 7 günü geçti mi. UAT'nin sertifika yenileme yapılandırmasına kanca eklendi; bir sonraki yenileme sertifikayı nginx'e kendiliğinden kopyalar. Runbook §4.1.
- **Dağıtım kaydında "Dağıtan" tek kaynaktan (#451).** Kurulum ve geri dönüş betikleri "Dağıtan"ı `HRMS_DEPLOYER` değişkeninden, yoksa git kullanıcı adından alır ve sunucudaki kayda da depodaki kayda da aynı değeri yazar. Önceden depodaki satır elle düzeltiliyordu; iki kayıt 18.11.2026 denetiminde 12 satırın 5'inde farklıydı (D-02). Kural CI'da denetlenir (ADR-0011 A31). Runbook §3.5.

### Düzeltildi
- **Kayıt değişince personel listesi bayat kalmıyor (#506).** Kişi kartında görev, acil durum kişisi veya evlilik bilgisi girildikten sonra liste ve süzgeç sonuçları en fazla 60 sn eski kalabiliyordu; senkronizasyon çalışması bitince de liste ve kart yenilenmiyordu. Kişi kaydını değiştiren her işlem artık kartı ve listeyi birlikte yeniler; senkronizasyon bitince bütün personel ekranları yenilenir. Kart ya da liste anahtarını tek başına yenileyen veya sorgu anahtarını elle yazan kod lint denetiminden geçmez (#357 ve #419 ile aynı sınıfın üçüncü örneği).
- **Personel listesinde görünüm seçimi kaybolmaz (#469).** Arama kutusuna yazdıktan hemen sonra tablo görünümüne geçilirse liste hemen ardından kart görünümüne dönebiliyordu. Gecikmeli arama, adresi yazarken az önce yapılan seçimi eski adresle eziyordu. Aynı kök neden #373'teki "Temizle" hatasına da yol açmıştı. Adres parametreleri artık tek bir ortak yoldan, en son yazılan değer üzerinden güncellenir. Kütüphanenin doğrudan kullanımı lint kuralıyla engellenir. Hata, `main`'de uçtan uca testin ara sıra düşmesiyle görüldü.
- **CI, paket arşivine kısa süre erişilemediğinde düşmez (#455).** 19.11.2026'da Ubuntu paket arşivine birkaç dakika bağlanılamadı; API imajının `apt-get` adımı ve uçtan uca testlerin tarayıcı kurulumu ilk bağlantı hatasında durdu ve `main` kırmızıya döndü. apt artık artan beklemeyle en çok 10 kez yeniden dener; aynı ayar UAT'de sunucuda yapılan imaj derlemesini de kapsar. Kural CI'da denetlenir (ADR-0011 A34).
- **UAT kurulumu ve geri dönüşü kapsayıcıların sağlıklı olmasını bekler (#441).** `deploy-uat.sh` ve `rollback-uat.sh` Docker'ın kapsayıcı sağlık durumunu tek seferde okuyordu. Docker ilk yoklamaya kadar durumu "health: starting" gösterir; imajları önbellekten gelen `v0.3.0-rc.1` kurulumu 26 saniyede bu satıra geldi ve çalışan sistemde "sağlıksız kapsayıcı" diye durdu. Betikler artık en çok iki dakika bekler; "unhealthy" görülürse hemen durur. Sağlık durumunu okuyan her betik satırının beklediği CI'da denetlenir.
- **UAT geri dönüşü, veritabanı kopyası olmadan dönüldüğünde de kaydı yazar (#444).** `rollback-uat.sh` geri dönüşü yapıp doğruladıktan sonra kayıt adımında mesajsız duruyordu: kaydın notu, koşul yanlışken başarısız olan bir komut ikamesiyle kuruluyordu ve `set -e` betiği orada kesiyordu. Aynı şemadaki her geri dönüşte sunucudaki sürüm bilgisi ve dağıtım kaydı yazılmıyordu. Hata 18.11.2026 canlı geri dönüş provasında (A6.1) bulundu. Bu biçim betiklerde ve iş akışlarında artık CI'da denetlenir.
- **UAT kurulumu yük betiklerini de sunucuya aktarır (#446).** `tools/load-test/README.md` ölçümün `/opt/dsg-hrms/tools/load-test` altından çalıştırılmasını söylüyordu, ama kurulum `tools/` dizinini aktarmıyordu; `v0.3.0-rc.1` KPÖ ölçümünde ilk komut düştü. Artık ölçen betikler de kurulan commit'ten gelir. Belgelerdeki sunucu yollarının kurulumla aktarıldığı CI'da denetlenir.
- **UAT kurulumu diski korur (#450).** `deploy-uat.sh` her kurulumda sunucuda derliyordu, ama derleme önbelleği ve sürüm etiketli imajlar hiç silinmiyordu. Disk 6 günde %50'den %72'ye çıktı (önbellek 46 GB, 22 imaj; `v0.3.0-rc.1` konfigürasyon denetimi D-21); bu hızla 7–8 günde dolacaktı. Betik şimdi kökte 15 GB boş alan yoksa sunucuya bir şey yazmadan durur. A6 geçince saklama kuralı dışındaki imajları siler (çalışan, önceki ve son baseline tutulur) ve önbelleği 10 GB'a indirir. Disk doluluğunu A6 sonucuna yazar. Kural runbook §3.7 ve KÖ-20'de; betikte bulunması CI'da denetlenir (ADR-0011 A31). Sunucu 19.11.2026'da elle temizlendi: %72 → %18.

---

## [0.3.0] — 2026-12-08 · T1 Personel Yönetimi

İK'nın 08.12.2026'da **kabul ettiği** sürüm (G3, `KR-153`). Kod `v0.3.0-rc.1` ile aynı commit'tir (`42d62bf`); değişiklikler aşağıdaki aday bölümündedir. Kabul formu: `docs/33061/TEC.11-gecerleme/kayitlar/2026-12-08-t1-kabul-formu.md`; kabul raporu: `docs/33061/TEC.11-gecerleme/raporlar/2026-12-08-t1-kabul-raporu.md`.

---

## [0.3.0-rc.1] — 2026-11-18 · T1 Personel Yönetimi kabul adayı

İK kabulüne (TEC.11) sunulan sürüm. Kabul planı: `docs/33061/TEC.11-gecerleme/T1-kabul-plani.md`. Doğrulama raporu 2.0 ve G2 yeniden kaydı: `docs/33061/TEC.9-dogrulama/raporlar/2026-11-15-t1-dogrulama-raporu.md` §5.2. Üretim kodu `104948f` ile aynıdır, yalnızca belgeler farklıdır. `SYG-PERS` 0.35, 80 madde.

Bu sürüm veritabanı değişikliği içerir: `v0.2.0`'dan bu yana 23 yeni migration. UAT'de kurulum öncesi kopya ve geri dönüş yordamı: UAT runbook §3.6 (`KR-144`).

### Güvenlik
- **picomatch açığı için süreli istisna (#434, `KR-149`).** 17.11.2026'da yüksek önemli bir ReDoS açığı (GHSA-fc5q-39xc-vjpf) paketin bütün sürümlerini kapsayarak yayımlandı; yamalı sürüm yok. Paket yalnızca geliştirme araçlarında (vite, vitest, eslint) bulunur; uygulamanın tarayıcı paketinde ve üretim bağımlılıklarında yoktur. Ön yüz bağımlılık kapısı artık bu durumda en çok 31 günlük, kararla yazılan bir istisnayı tanır; süresi dolan istisna veya kritik ya da üretimdeki açık CI'ı yine düşürür. Yama yayımlandığında istisna kaldırılır. UAT kurulumu da artık yalnızca CI'ı başarılı commit'le yapılır (`KR-150`).
- **follow-redirects 1.16.2 (#305).** 01.11.2026'da yayımlanan yüksek önemli açık (GHSA-mrwp-f3q8-3g9p) kapatıldı: özel kimlik bilgisi başlıkları başka bir alana yönlendirmede silinmeyebiliyordu. Paket ön yüzde `axios` üzerinden dolaylı gelir; `main` bu yüzden kırmızıya düştü ve kayıt otomatik açıldı. Aynı denetimde geliştirme araçları da güncellendi (typescript-eslint 8.72.1).
- **System.Security.Cryptography.Pkcs 10.0.13'e sabitlendi (#223).** MailKit ve SQL Server sürücüsü üzerinden dolaylı gelen 10.0.0 sürümünde 13.10.2026'da iki hizmet engelleme (DoS) açığı yayımlandı: CVE-2026-84008 (yüksek) ve CVE-2026-70162 (orta). `main` 14.10.2026'da bu yüzden kırmızıya düştü; kayıt otomatik açıldı.
- **zod 4.6.7, vitest 5.0.3 ve undici 8.12.3 (#288).** 24.10.2026'da yayımlanan açıklar kapatıldı: zod'da büyük koleksiyon doğrulamasında bellek tüketimi (yüksek), vitest'te geliştirme sunucusunda kod enjeksiyonu (orta, yalnızca geliştirme bağımlılığı). Aynı gün `undici`'de (test ortamındaki `jsdom` üzerinden) üç yüksek önemli açık da kapatıldı.
- **follow-redirects 1.16.1 (#250) ve vite 8.3.4 (#255).** Ön yüzün dolaylı ve geliştirme bağımlılıklarında yayımlanan yüksek önemli açıklar kapatıldı. Açıklar tarayıcıya giden pakette değildi.
- **Varsayılan yetki politikası oturum ister (#257, `KR-117`).** Yetki işareti taşımayan bir uç nokta artık anonim kalmaz. Oturumsuz erişilebilen uçların listesi mimari testinde sabittir.
- **Uygulama veritabanına kısıtlı rolle bağlanır (#258, `KR-118`).** Uygulama denetim, erişim ve güvenlik kayıtlarını yalnızca okuyup ekleyebilir. Bu kayıtları değiştiremez, silemez ve koruma tetikleyicisini kapatamaz.
- **Erişim kaydında arama metni maskelenir (#259).** Arama kutusuna yazılan TCKN, telefon ve e-posta erişim kaydına düz metin yazılmaz.

### Eklendi
- **Tarihçe işe giriş tarihinden başlar (#425).** Kişi kartındaki tarihçede firma, şube, birim ve ünvan artık işe giriş tarihinden itibaren görünür: sistemin devreye alınmasından önceki dönemler LOGO'daki görevlendirme geçmişinden bir kez aktarılır (aktif ve ayrılmış tüm siciller). Tarihçe yalnızca değişikliği ayrı dönem olarak gösterir. LOGO'da 2020 öncesi ünvan kaydı olmadığından o dönemlerde "LOGO'da kayıt yok" yazar. LOGO'dan yalnızca tarih, firma, şube, birim ve ünvan okunur; ücret bilgisi okunmaz (`KR-147`).
- **Çok sicilli kişide sicil sırası (#424).**İK veya Sistem Yöneticisi, birden fazla aktif sicili olan kişinin kartında "Sicil sırası" ile aktif sicillerin sırasını değiştirebilir; ilk sıradaki sicil esas sicildir ve personel listesi, kişi kartının ilk sekmesi, dışa aktarma ve kişinin genel bilgileri bu sicilden gelir. "Varsayılana dön" işe giriş tarihi en eski aktif sicile döndürür. Değişiklik denetim izine yazılır (`KR-146`).
- **Telefonda kullanılabilirlik (#377, T1).** Personel listesi, süzgeç paneli, kişi kartı, Profilim ve "İK'ya bildir" 360 piksel genişlikte yatay kaymadan kullanılır. Dokunmatik ekranda düğmeler, alanlar ve kaldırılabilen süzgeç etiketleri en az 44 × 44 pikseldir; fareyle kullanılan ekranda boyutlar değişmez. Liste altındaki sayfalama satırı telefonda iki satıra kırılır; önceden "Sonraki sayfa" düğmesi ekranın dışında kalıyordu. Telefonda personel listesi kart görünümüyle açılır, tablo seçimi sunulmaz.
- **Özel nitelikli verinin yeniden şifrelenmesi (#375, T1).** Sistem → Parametreler ekranında, yalnızca Sistem Yöneticisine görünen "Özel nitelikli veri şifrelemesi" bölümü. Bölüm kan grubu ve önerilen kan grubu kayıtlarının hangi anahtarla şifreli olduğunu sayılarıyla gösterir. "Yeniden şifrele" işi eski anahtarla şifreli değerleri, değiştirmeden güncel anahtarla yeniden yazar ve eski anahtarla kalan kayıt sayısını raporlar. İş denetim kayıtlarında tek bir güvenlik olayı olarak görünür. Yeni izin: `system.encryption.update`, yalnızca Sistem Yöneticisi (`KR-138`). Anahtar döndürmek için ortam dosyasında `PERSONAL_DATA_KEY_K2` ve `K3` yuvaları açıldı; yordam UAT runbook §5.1'de. Bu sürüm bir veritabanı değişikliği içerir: yeni izin ve Sistem Yöneticisi rol izni.
- **Kalan liste süzgeçleri (#371, T1).** Personel listesinin süzgeç panelinde kan grubu, evlilik yardımı, evlilik tarihi, fotoğraf (var / yok) ve acil durum kişisi (var / yok) süzgeçleri. Fotoğraf dışındakiler yalnızca korumalı alanları görme izni olan kullanıcıya sunulur; değerleri erişim kaydına yazılmaz. Kan grubu şifreli tutulduğu için süzgeç uygulama belleğinde çalışır; bu süzgeçle listelenen ve dışa aktarılan her kişi için özel nitelikli veri erişim kaydı yazılır. Dışa aktarma aynı süzgeçleri uygular.
- **T1 parametreleri (#365, T1).** Sistem → Parametreler ekranında yeni "KVKK" grubunda personel verisinin saklama süresi (`PRM-KVK-03`, 1–100 yıl) görünür ve düzenlenir. Boş değer "karar bekliyor" anlamına gelir; T1'de bu parametreye göre hiçbir kayıt silinmez, imha Y2'dedir. En büyük sayfa boyutu (`PRM-GRN-03`) artık varsayılan sayfa boyutundan (`PRM-GRN-02`) küçük olamaz; kuralı bozan değişiklik kaydedilmez. Boş bırakılabilen parametrelerin değeri ekrandan silinip kaydedilebilir.
- **Denetim kayıtları ekranı (#363, T1).** Sistem menüsündeki "Denetim kayıtları" ekranı `audit.log.view` izni olan kullanıcıya görünür. Değişiklik, erişim, dışa aktarma ve güvenlik olayı kayıtları tek, sayfalı ve salt okunur listede, yeniden eskiye gösterilir. Süzgeçler: tarih aralığı (varsayılan son 7 gün), kayıt türü, işlemi yapan ve verisi görüntülenen kişi. Kişi süzgeçleri personel görme izni olan kullanıcıya sunulur. Satırın ayrıntısında kayıttaki değerler maskeli hâliyle, izleme kimliği ve IP adresi görünür. Ekranı görüntülemek de erişim kaydına yazılır. Yeni uç: `GET /api/v1/audit/entries`. Bu sürüm bir veritabanı değişikliği içerir: denetim tablolarına zaman dizinleri.
- **Evlilik tarihi ve evlilik yardımı (#361, T1).** Kişi kartının "Genel Bilgiler" bölümünde evlilik tarihi ve evlilik yardımı (Aldı / Almadı) yer alır. Bu bilgiyi yalnızca `personnel.person.view_sensitive` izni olan görür; izni olmayan kişi kendi kartında da görmez. `personnel.person.update` izni olan kullanıcı, medeni hâli Evli olan kişide bilgiyi girer, değiştirir ve siler. Medeni hâl Bekar'a dönerse girilmiş bilgi korunur ve görünür, ama düzenlenemez. Tarih bugünden sonra veya doğum tarihinden önce olamaz. Değişiklikler denetim izine maskeli yazılır. Yeni uçlar: `PUT` ve `DELETE /api/v1/personnel/persons/{personId}/marriage`. Bu sürüm bir veritabanı değişikliği içerir: `personnel.person_marriage` tablosu.
- **İstihdam tarihçesi (#359, T1).** Kişi kartının ve "Profilim"in her istihdam sekmesinde "Tarihçe" düğmesi var. Pencere firma, şube, birim, ünvan ve görev dönemlerini başlangıç ve bitiş tarihleriyle, yeniden eskiye listeler; açık dönemde "Devam ediyor" yazar. "Tarihteki durum" alanına bir tarih girilince o tarihte geçerli bilgiler gösterilir; T1 öncesi bir tarih için "Bu tarih için kayıt yok" yazar. Yeni uç: `GET /api/v1/personnel/persons/{personId}/employments/{registryCode}/history`. Yetki ve kapsam kartla aynıdır; kişi kendi tarihçesini görür. Her görüntüleme erişim kaydına yazılır.
- **Kişi kartından görev girişi (#353, T1).** `personnel.person.update` izni olan kullanıcı kartın "Çalışma Hayatı" bölümündeki "Görevi" alanından sicile görev atar: referans verideki aktif görev tanımlarından birini ve başlangıç tarihini (varsayılan bugün) seçer. Önceki açık görev yeni görevin başlangıcıyla kapanır ve tarihçede kalır. İşe girişten önceki veya çıkıştan sonraki tarih ve çakışan dönem reddedilir; nedeni pencerede görünür. Yanlış girilen güncel görev onaydan sonra silinir. İki sicilli kişide her sicilin görevi ayrıdır. Görev seçenekleri yeni `GET /api/v1/personnel/duty-options` ucundan gelir ve giriş izniyle okunur. Değişiklikler denetim izine yazılır.
- **Referans veri ekranı (#350, T1).** Sistem menüsündeki "Referans veri" ekranı `reference.definition.view` izni olan kullanıcıya görünür. Ünvan, görev, yakınlık ve kan grubu tanımları sekmelerde, pasifleriyle birlikte listelenir. `reference.definition.update` izni olan kullanıcı yeni tanım ekler, adını değiştirir, onay aldıktan sonra pasife alır ve pasif tanımı yeniden aktif eder (#352, `KR-136`). Ünvanda kod zorunludur ve LOGO'daki koddur; görev ve yakınlıkta kod boş bırakılırsa otomatik verilir. Tanım silinmez; pasif tanım yeni girişte seçilemez, geçmiş kayıtlarda adıyla görünür. Yeniden aktif edilen tanımın kodu ve adı değişmez. Kan grubu tanımları ekrandan değiştirilemez (`KR-129`). Değişiklikler denetim izine yazılır. Bu sürüm bir veritabanı değişikliği içerir: iki iznin açıklaması güncellenir.
- **Acil durum kişileri (#346, T1).** Kişi kartında "Acil Durum Kişileri" bölümü var. İK ve Sistem Yöneticisi (`personnel.person.update`) bir kişiye birden fazla acil durum kişisi ekleyebilir, düzenleyebilir ve silebilir. Her kayıtta yakınlık, ad, soyad ve cep telefonu bulunur ve dördü de zorunludur; telefon üyelikteki kuralla doğrulanır. Bilgi LOGO'dan gelmez, HRMS'te tutulur. Kişi kendi acil durum kişilerini "Profilim"de görür ama değiştiremez. Bölümü kişinin kendisi dışında yalnızca `view_sensitive` izni olanlar görür; diğer kullanıcıların yanıtında alan hiç yer almaz. Değişiklikler denetim izine maskeli yazılır. Bu sürüm bir veritabanı değişikliği içerir: `personnel.emergency_contact` tablosu eklenir.
- **Senkronizasyon hatası ve şema sapması bildirimi (#342, T1).** LOGO senkronizasyonu başarısız olduğunda veya LOGO şemasında sapma bulunduğunda, yeni `PRM-BLD-01` parametresindeki rollerin (varsayılan: Sistem Yöneticisi) aktif kullanıcılarına zilde bildirim düşer. Aynı türde okunmamış bildirim varken yenisi yazılmaz; LOGO uzun süre kapalı kalsa da bildirim birikmez. Bildirime tıklanınca "Senkronizasyon" ekranı açılır. Kısmen tamamlanan ve uyarılı çalışmalar bildirim üretmez.
- **Senkronizasyon durumu ekranı (#340, T1).** Personel menüsündeki "Senkronizasyon" ekranı `personnel.sync.view` izni olan kullanıcıya görünür. Son çalışmalar en yeni önce listelenir: başlangıç, süre, zamanlanmış veya elle, sonuç ve başarısızlık nedeni; okunan, eklenen, güncellenen, pasifleşen ve uyarı sayıları. `personnel.sync.create` izni olan kullanıcı "Şimdi senkronize et" ile çalışmayı başlatır. Çalışma sürerken düğme pasiftir ve ikinci istek reddedilir; ekran kendini yeniler, sonuç listede görünür. Uygulama çalışma sırasında durduysa o çalışma "Yarıda kaldı" olarak görünür.
- **Veri kalitesi raporu (#335, T1).** Personel menüsündeki "Veri kalitesi" ekranı `personnel.quality.view` izni olan kullanıcıya görünür. Kullanıcı, aktif istihdamlardaki veri kalitesi uyarılarını görür: TCKN yok veya geçersiz, doğum tarihi yok, iletişim bilgisi yok, geçersiz telefon biçimi, paylaşılan e-posta, ünvanı boş, görevi boş. Uyarılar türe göre süzülür, her türün sayısı ve son senkronizasyonun sonucu da gelir. "Üye olamayacak kişiler" listesi, hesabı olmayan ve T3 üyelik koşulunu karşılamayan aktif kişileri nedeniyle gösterir. `personnel.quality.export` izniyle rapor Excel'e aktarılır. Raporda TCKN, e-posta ve telefon yer almaz; görüntüleme ve aktarım erişim kaydına yazılır. Ekranın üstünde son senkronizasyonun sonucu, her uyarı türünün sayısı ve seçilen türde ne yapılması gerektiği yazar; kişiye kartından gidilir. Senkronizasyon uyarısı artık kartın aktif olup olmadığını da tutar (migration).
- **Personel listesini dışa aktarma (#330, T1).** Liste ekranındaki "Dışa aktar" düğmesi `personnel.person.export` izni olan kullanıcıya görünür. Kullanıcı Excel veya PDF'i ve aktarılacak alanları seçer; seçim sonraki aktarım için hatırlanır. Diyalog aktarılacak kişi sayısını gösterir. Kullanıcı, listenin süzgece uyan bütün kayıtlarını Excel veya PDF olarak indirir; kişiler ekrandaki listeyle aynı küme ve sıradadır. Ad ve soyad her satırda vardır; diğer alanlar seçilir. Seçilebilir alanlar görünürlük kurallarından gelir: adres ve kan grubu yalnızca bu alanları görme izniyle, tam TCKN'yi göremeyenin dosyasında TCKN maskelidir. Dosyanın ilk sayfasında rapor bilgisi (üretim zamanı, son başarılı senkronizasyon, üreten, süzgeçler, kayıt sayısı) ve KVKK uyarısı bulunur. Excel'de TCKN, sicil ve telefon metin olarak yazılır, tarih `GG.AA.YYYY` biçimindedir, başlık satırı sabittir. PDF yatay A4'tür; fotoğraf seçilirse küçük fotoğraf eklenir. Her aktarım erişim kaydına biçim, alanlar, süzgeç, sayı ve kişilerle yazılır; korumalı süzgecin değeri yazılmaz. Tek seferde en fazla 50.000 kişi aktarılır. **Lisans:** PDF kütüphanesi PDFsharp/MigraDoc AGPL-3.0'a geçtiği için kullanılmadı; PDF projede zaten bulunan SkiaSharp ile üretilir (`KR-131`).
- **Kan grubu (#317, T1).** Kan grubu LOGO'dan aktarılır ve kişi kartının "Genel Bilgiler" bölümünde görünür. Yalnızca kişinin kendisi ile İnsan Kaynakları ve Sistem Yöneticisi görür; diğer kullanıcılara hiç gönderilmez. Veritabanında şifreli tutulur. Gösterildiği her açılış ayrıca özel nitelikli veri görüntülemesi olarak kaydedilir. Yerel geliştirme ortamında kan grubu aktarılmaz. **Kurulum:** uygulama artık özel nitelikli veri anahtarı (`PERSONAL_DATA_KEY_K1`) olmadan açılmaz.
- **Personel fotoğrafı (#313, #315, T1).** Fotoğraflar LOGO'dan senkronizasyonla gelir ve personel listesindeki kartta, kişi kartında, Profilim'de ve sol alttaki kullanıcı kartında görünür; fotoğrafı olmayan kişide baş harfler kalır. Fotoğraf LOGO'da nasıl görünüyorsa HRMS'te de öyle görünür. Kişinin fotoğrafı, liste kartında görünen sicilin LOGO kartından alınır. Her çalışmada yalnızca fotoğrafların özeti okunur; görüntü yalnızca LOGO'da değiştiyse aktarılır ve en fazla 400 piksele küçültülerek saklanır, orijinal saklanmaz. LOGO'da silinen fotoğraf HRMS'ten de kaldırılır. Fotoğrafı görme kuralları kartla aynıdır. Personelin kendi fotoğrafını yüklemesi için ekran yoktur.
- **Kişi kartı ekranı ve Profilim (#311).** Listede bir kişiye tıklayınca kartı açılır; "Listeye dön" listeyi aynı süzgeç ve sayfayla getirir. Kartta "Genel Bilgiler", "İletişim Bilgileri" ve her istihdam için bir sekmede "Çalışma Hayatı" (kıdem "X Yıl Y Ay Z Gün") bulunur; kayıtlı olmayan iletişim alanında "Kayıtlı değil" yazar, adresi göremeyen kullanıcıda adres alanı hiç çıkmaz. "Profilim" herkese açıktır; sol menüden ve sol alttaki kullanıcı kartının menüsünden açılır. Kullanıcı kartında adın altında giriş e-postası yazar (oturum yanıtına `email` alanı eklendi). Personeli görme izni olmayan kullanıcı liste adresini yazsa da kendi profiline yönlenir.
- **Yeni uygulama kabuğu ve ana sayfa (#309).** Sol menü bölüm başlıklarıyla (Genel Bakış, Personel, Sistem) gelir; bağlantılar yetkiye göre görünür, menü daraltılabilir ve telefonda çekmece olarak açılır. Menünün altında kullanıcı kartı ve "Çıkış yap" düğmesi var; hesap işlemleri ve sistem parametreleri kullanıcı menüsünden sol menüye taşındı. Üst çubukta konum yolu ve personeli görebilen kullanıcı için hızlı personel araması bulunur. Ana sayfada karşılama, yetkiye göre hızlı erişim kartları ve sistem durumu yer alır.
- **Kişi kartı ve "Profilim" API'si (#276, T1).** Rolü olmayan personel yalnızca kendi kartını görür; İK ve Sistem Yöneticisi tüm personeli görür. Kapsam dışındaki kişi ile var olmayan kişi aynı yanıtı alır. Tam TCKN'yi göremeyen kullanıcı, kendi kartında da `123******01` biçiminde maskeli görür. Kartta yaş ve her istihdamın kıdemi hesaplanır; ayrılan personelde çıkış günü sayılır. Her kart açılışı erişim kaydına yazılır. Ekranlar sonraki sürümlerde gelecek.

- **LOGO'dan T1 kişi alanları ve kurum tanımları (#280).** Cinsiyet, önceki soyadı (yalnızca kadın personelde), medeni hâl, eğitim ve adres senkronize edilir; şube (şehir dahil) ve birim tanımları HRMS'e alınır. Din ve sağlık alanları okunmaz. Senkronizasyon önce kişi ve istihdamı kaydeder; T1 adımı başarısız olursa bu değişiklikler kalır ve çalışma "kısmen tamamlandı" olarak kaydedilir. Henüz ekranda gösterilmiyor.
- **Kişi kartında genel bilgiler ve adres (#282).** Kart API'si cinsiyet, önceki soyadı, medeni hâl ve eğitimi döndürür. Adres yalnızca İK'ya, Sistem Yöneticisine ve kişinin kendisine gider; diğer kullanıcıların yanıtında bu bölüm hiç yer almaz.
- **Tarih aralıklı istihdam nitelikleri (#285, değişiklik talebi #284).** Firma, şube, birim, ünvan, statü ve SGK meslek bilgisi tarihleriyle tutulur. Değer değişince eski kayıt o gün kapanır; istihdam bitince açık kayıt çıkışın ertesi günü kapanır. Çakışan aralıkları veritabanı reddeder. Kartın her istihdam sekmesi güncel nitelikleri gösterir. Geçmiş, bu sürümün kurulduğu günden başlar.
- **Referans veri çekirdeği (#293).** Ünvan, görev ve kan grubu tanımları HRMS'te tutulur. İK görev tanımı ekleyebilir, adını değiştirebilir, pasife alabilir; tanım silinmez. Kan grubu tanımları değiştirilemez (`KR-129`). Kartta ünvan adı tanımdan gelir; karşılığı olmayan kod boş görünür. Yönetim ekranı sonraki sürümde.
- **Kişiye görev girişi (#297).** İK ve Sistem Yöneticisi bir istihdama görev ve başlangıç tarihi girer; önceki görev bu tarihle kapanır ve geçmişte korunur. Çakışan dönem ve açık görevden önce başlayan giriş reddedilir; istihdam bitince açık görev kapanır. Görev kaydı silinmez, yumuşak silinir. Kartta güncel görev görünür.
- **Personel listesi API'si (#299).** Liste sayfalanır; varsayılan sayfa boyutu 24'tür ve en büyük boyutla birlikte parametreden gelir. Hızlı arama ad, soyad, önceki soyadı ve sicilde çalışır; Türkçe karakterden bağımsızdır ("isik" IŞIK'ı bulur). TCKN ile arama yalnızca tam TCKN'yi görme izniyle yapılır. Varsayılan liste yalnızca aktif personeldir. Ayrılan personelin görünür kalma süresi parametreyle belirlenir (boş = süresiz). Birden fazla sicili olan kişi bir kez, en son işe girdiği sicille görünür. Liste erişim kaydına ekranda gösterilen kişiler de yazılır.
- **Personel listesi süzgeçleri (#301).** Liste firma, şehir, şube, birim, ünvan, görev, statü, SGK meslek, eğitim, cinsiyet ve medeni hâle göre süzülür; bir süzgeçte seçilen değerlerden herhangi birine uyan, farklı süzgeçlerin hepsine uyan kişiler gelir. Ad, soyad, sicil, e-posta, telefon ve adreste "içinde geçen" arama; doğum, işe giriş ve çıkış tarihinde aralık; yaş ve kıdemde yıl aralığı vardır. Adres ve TCKN süzgeci yalnızca bu alanları görebilen kullanıcıya sunulur; diğerlerinin isteği reddedilir. Bu süzgeçlerin değeri erişim kaydına yazılmaz, yalnızca kullanıldığı yazılır.
- **Personel listesi ekranı (#303).** Üst çubuktaki "Personel" bağlantısıyla açılır. Liste kart ızgarasıyla gelir; kartta ad soyad, sicil, şube / birim, ünvan / görev ve birden fazla sicili olan kişide "X sicil" işareti görünür. Fotoğraf gelene kadar baş harfler gösterilir. Görünüm değiştirici aynı süzgeç ve sayfayla tabloya geçer. Hızlı arama, çalışma durumu (varsayılan Aktif) ve süzgeç paneli vardır; seçili süzgeçler etiket olarak görünür ve "Temizle" ile kaldırılır. Sayfa boyutu seçenekleri parametredeki en büyük değeri aşmaz. Süzgeç, sayfa ve görünüm adres çubuğunda tutulur.
- **Personel listesinde ve kişi kartında "Son senkronizasyon" (#325).** Gösterilen verinin ne kadar güncel olduğu başlıkta yazar: son başarılı senkronizasyonun günü ve saati. Son deneme başarısız olduysa yanında uyarı çıkar. Bilgi "Profilim"de de görünür.
- **"İK'ya bildir" (#327).** Personel kendi kartındaki (Profilim) "İK'ya bildir" düğmesiyle telefon, e-posta, adres, eğitim, medeni hâl veya kan grubu için İK'ya düzeltme talebi gönderir; aynı alan için tek açık talep olur. Talep, İnsan Kaynakları rolündeki herkese üst çubuktaki bildirim zilinde görünür; zil okunmamış bildirim sayısını gösterir ve talebe götürür. İK, yeni "Düzeltme talepleri" ekranında talepleri görür ve düzeltmeyi LOGO'da yaptıktan sonra kapatır. Sistem parametrelerine "İK'ya bildir e-posta adresi" eklendi (`PRM-PRS-02`); tanımlıysa bu adrese, kişinin adı ve önerilen değer yazmadan yalnızca talebe bağlantı içeren bir e-posta gider. İK talebi kapatınca önerilen değer silinir. Önerilen kan grubu şifreli saklanır.

### Değişti
- **Tarihçe tamamen LOGO görevlendirme geçmişini yansıtır (#432).** Kişi kartındaki tarihçede firma, şube, birim ve ünvan dönemleri işe giriş tarihinden bugüne LOGO'daki görevlendirme geçmişinden gelir; her senkronizasyon geçmişi yeniden okur. İK'nın LOGO'da geçmişe yönelik yaptığı düzeltme bir sonraki senkronizasyonda tarihçeye yansır ve denetim izinde görünür. Statü ve SGK meslek yalnızca güncel değer olarak tutulur. Önceki yapıda devreye alma öncesi dönemler bir kez aktarılıyordu; düzeltmeler yansımıyor ve aktarılan dönem sayısı ortamın kurulum gününe göre değişiyordu.
- **Kendi görevini ve acil durum kişilerini girme (#355, T1, `KR-137`).** Görev ve acil durum kişisi girme izni (`personnel.person.update`) olan kullanıcı bu bilgileri artık kendisi için de girer, değiştirir ve siler; "Profilim"de de düğmeler görünür. İzni olmayan kişi kendi kartında yalnızca görür. Değişiklikler denetim izine yazılır.
- **Acil durum kişisinin yakınlığı listeden seçilir (#348, `KR-135`).** Yakınlık artık serbest metin değil; referans verideki yeni "Yakınlık" tanımlarından seçilir. İlk tanımlar Eşi, Annesi, Babası ve Kardeşi'dir; İK yenisini ekleyebilir veya pasife alabilir. Pasife alınan tanım yeni girişte seçilemez ama eski kayıtta adıyla görünür. Bu sürüm bir veritabanı değişikliği içerir: mevcut kayıtların yakınlığı adıyla tanıma eşlenir, eşleşmeyen kayıt varsa güncelleme durur.
- **Senkronizasyon uyarısı e-postayla da gidiyor (#344, `KR-134`).** Senkronizasyon başarısız olduğunda veya LOGO şemasında sapma bulunduğunda, zildeki bildirimi alan kullanıcıya LOGO'daki kurumsal adresine e-posta da gönderilir. E-postada kişisel veri yok; neden ve senkronizasyon ekranına bağlantı var. Okunmamış bildirim varken e-posta da tekrarlanmaz. `PRM-BLD-01`'in biçimi ve varsayılanı karar kaydına işlendi (`KR-133`).
- **Düzeltme talebi bildirimi sistem yöneticisine de gider (#333, `KR-132`).** "İK'ya bildir" talebi oluşunca uygulama içi bildirim İK rolüyle birlikte Sistem Yöneticisi rolündeki etkin kullanıcılara da yazılır; iki role sahip kullanıcı tek bildirim alır. E-posta değişmedi: yalnızca parametredeki İK adresine gider.
- **Arayüz yenilendi (#322).** Sol menü giriş ekranıyla uyumlu koyu lacivert zemine geçti; menünün üstünde sistemin tam adı (İnsan Kaynakları Yönetim Sistemi) yazıyor ve seçili öğe dolgulu mavi. İçerik zemini açık mavi-gri. Sayfa başlıkları simgeli, dalga desenli bir şeritte. Personel listesinde arama ve süzgeçler beyaz bir araç çubuğunda.
- **Birden fazla aktif sicili olan kişide işe ilk girilen sicil esas alınır (#321, `KR-130`).** Liste kartındaki sicil, şube, birim ve ünvan; kişinin LOGO'dan gelen genel bilgileri ve fotoğrafı aktif siciller arasında işe giriş tarihi en eski olandan alınır. Önceden en son işe girilen sicil esastı. Aktif sicili olmayan kişide kural değişmedi: çıkış tarihi en yeni sicil.
- **İK rolünün adı "İnsan Kaynakları" oldu ve T1 izinleri eklendi (#276).** İK artık senkronizasyonu elle de başlatabilir (`KR-126`); denetim kayıtlarını ve sistem parametrelerini de görür ve parametreleri değiştirebilir (#278, `KR-128`). Senkronizasyon izinlerinin kodu `identity.sync.*` iken `personnel.sync.*` oldu.
- **Ad ve soyad Türkçe kurala göre sıralanır ve aranır (#244).** Hesap işlemleri ekranında Ç, İ, Ö, Ş ve Ü alfabedeki yerlerinde sıralanır. "ışık" araması IŞIK'ı, "ismail" araması İSMAİL'i bulur. Aramada ASCII `I`, Türkçedeki gibi `ı` sayılır; bu yüzden `ISMAIL` yazmak İSMAİL'i bulmaz.

### Düzeltildi
- **UAT kurulumu API'nin ayağa kalkmasını bekler (#430).** `deploy-uat.sh` doğrulamada `/health/ready`'yi tek denemede istiyordu; web arayüzü API'den önce hazır olduğunda nginx `502` döndü ve 16.11.2026 kurulumu, çalışan bir sistemde, dağıtım kaydını yazmadan durdu. Uç artık 2 dakikaya kadar bekleniyor; CI, betiklerdeki her sağlık ucu isteğinin yeniden denendiğini denetliyor.
- **Senkronizasyon uyarısı e-postası kısa bir ağ kesintisinde kayboluyordu (#422).** LOGO'ya ulaşılamayan kesinti SMTP sunucusunu da etkiliyordu ve e-posta 12 saniye içindeki üç denemeden sonra bırakılıyordu. Senkronizasyon uyarısı ve "İK'ya bildir" e-postası artık 1, 5 ve 15 dakika sonra yeniden denenir. Doğrulama kodları eskisi gibi ertelenmez.
- **İK'nın e-posta adresi izin listesinde değilse görünmüyordu (#423).** `/health/notifications`, `PRM-PRS-02` adresi çalışan uygulamanın izin listesinde değilse `Degraded` döner; adres yanıta yazılmaz. UAT'de ortam dosyası değiştiğinde kapsayıcı yeniden oluşturulmalıdır (runbook §10.2).
- **Referans veri ekranında değiştirilen ünvan ve görev adları kişi kartında ve listede bir dakikaya kadar eski görünüyordu (#419).** Ekran değişiklikten sonra yalnızca seçim listelerini yeniliyordu. Artık bütün personel ekranları yenilenir; yeni ad kartı yeniden açınca hemen görünür.
- **Personel listesinde süzgeçten hemen sonra "Temizle" etkisiz kalıyordu (#373).** Süzgeç uygulandıktan kısa süre sonra "Temizle"ye basılınca süzgeçler kalkıp kendiliğinden geri geliyordu: arama kutusunun beklemesi, değişmemiş arama terimini eski adresle yeniden yazıyordu. Artık terim değişmediyse adrese hiçbir şey yazılmaz.
- **Profilim'de kendine girilen acil durum kişisi ve görev sayfada hemen görünmüyordu (#357).** Kayıt sunucuya yazılıyor ama "Profilim" sayfa elle yenilenene kadar eski bilgiyi gösteriyordu. Artık kayıt, değişiklik ve silmeden sonra hem kişi kartı hem "Profilim" yenilenir.
- **"Aktif" personelde şube süzgecine başka şubeler de giriyordu (#338).** İstihdam süzgeçleri kişinin ayrılmış sicillerinde de aranıyordu. Bugün başka şubede çalışan ama eski bir sicili seçilen şubede olan kişi listeye ve dışa aktarılan dosyaya giriyordu. Artık "Aktif" seçiliyken firma, şube, il, birim, ünvan, statü, meslek, görev, sicil no, işe giriş tarihi ve kıdem süzgeçleri yalnızca aktif sicillere bakar (SYG-PERS-022). "Ayrılan" ve "Tümü"de kişinin herhangi bir sicili eşleşir. İki aktif sicili olan kişi her iki şubede de listelenir; kartında esas sicilin şubesi ve "X sicil" işareti görünür.
- **Bildirimden açılan düzeltme talepleri ekranında yeni talep bazen görünmüyordu (#338).** Ekran son bir dakika içinde açılmışsa liste sunucuya yeniden sorulmuyordu; ekran zaten açıksa hiç yenilenmiyordu. Artık talep bildirimine tıklanınca liste her zaman yeniden alınır.
- **Üst çubuktaki personel araması personel listesi açıkken kayboluyordu (#322).** Liste önce süzülüyor, ardından sayfa eski arama terimini geri yazdığı için süzgeç kalkıyordu. Artık arama korunur ve listenin arama kutusuna da yazılır.
- **Geniş ekranda sağda boşluk kalıyordu (#327).** İçerik alanı 1600 pikselle sınırlıydı; 2560 piksel genişlikteki ekranda sağda yaklaşık 700 piksel boş kalıyordu. Sınır kaldırıldı. Personel kartları 1920 pikselden geniş ekranda daha çok sütuna yayılır (2560 pikselde 6), böylece kartlar aşırı genişlemez.
- **Personel parametreleri ekranda görünmüyordu (#327).** Sistem parametreleri ekranı yalnızca tanıdığı bölümleri gösteriyordu ve "Personel" bölümü bu listede yoktu. Bu yüzden ayrılan personelin görünür kalma süresi (PRM-PRS-01) ekrandan değiştirilemiyordu. "Personel" bölümü eklendi. Tanınmayan bir bölüm artık gizlenmez, sonda gösterilir. Sayfa boyutu parametrelerine de Türkçe ad verildi.

---

## [0.2.0] — 2026-10-13 · T3 Kimlik Yönetimi

İK'nın 13.10.2026'da **kabul ettiği** sürüm (G3, `KR-105`). Kod `v0.2.0-rc.5` ile aynı commit'tir (`149f6ee`); değişiklikler aşağıdaki aday bölümlerindedir. Kabul formu: `docs/33061/TEC.11-gecerleme/kayitlar/2026-10-13-t3-kabul-formu.md`.

---

## [0.2.0-rc.5] — 2026-10-12 · T3 Kimlik Yönetimi kabul adayı (5)

`v0.2.0-rc.4`'ün yerine İK kabulüne sunulan sürüm. Bilgi İşlem'in kabul senaryoları provasında çıkan düzeltmeyi içerir; kabul planındaki düzeltmeler (#196) yalnızca belgede yapıldı.

### Düzeltildi
- **Personel aramasında "i" ve "İ" (#306).** "İSMAİL" ya da "ismail" yazınca kişi bulunmuyordu. Ad sütunları Türkçe sıralamalı olduğu için veritabanı "I" harfini noktasız "ı" yapıyor, uygulama ise "i" yapıyordu. Mevcut kişilerin yaklaşık üçte ikisinin arama anahtarı bu yüzden hatalıydı; anahtarlar migration ile yeniden üretildi. Ad ve soyad süzgeçleri de düzeldi.
- **Personel listesi incelemesi (#306).** Kartta fotoğraf üstte, bilgiler ortalı. Süzgeçteki çoklu seçimde her seçenekte onay kutusu var ve seçim yapınca liste kapanmıyor. Şube ve birim seçeneklerinde firma adı parantez içinde görünüyor; aynı adlı şube ve birimler ayırt edilebiliyor.
- **Parametre ekranında T5'e ait bir parametre görünüyordu (#198).** "İK'nın kilitli hesabı açabilmesi" (PRM-HSP-03) hiçbir işleve bağlı olmadan listeleniyordu. Kilit açma T5 Kullanıcı Yönetimi kapsamında; parametre o modülle birlikte gelecek (SYG-KMLK-076).

---

## [0.2.0-rc.4] — 2026-10-11 · T3 Kimlik Yönetimi kabul adayı (4)

`v0.2.0-rc.3`'ün yerine İK kabulüne sunulan sürüm.

### Değiştirildi
- **İki adımlı doğrulama kullanıcı tercihine bağlı (#190, `KR-104`).**
  - Sistem parametresi (PRM-KML-08) 2FA'yı yalnızca kullanıma açar; her kullanıcı "Hesap güvenliği" ekranından kendi hesabında açar veya kapatır. Varsayılan kapalı.
  - Açmak için mevcut parola ve seçilen kanala gelen kodun doğrulanması gerekir; kapatmak için mevcut parola.
  - Parametre açılırken uyarı, 2FA'yı kendisi açmış kişi sayısını gösterir.
  - Onaylı gereksinimlerde değişiklik talebi; İK onaylı.

### Eklendi
- "Hesap güvenliği" ekranı ve uçları (`/api/v1/identity/account/two-factor`).
- **Kurtarma:** İK, doğrulama kodunu alamayan kişinin 2FA'sını "Hesap işlemleri" ekranından gerekçe girerek kapatır (`POST /api/v1/identity/accounts/{personId}/two-factor/reset`).

---

## [0.2.0-rc.3] — 2026-10-10 · T3 Kimlik Yönetimi kabul adayı (3)

`v0.2.0-rc.2`'nin yerine İK kabulüne sunulan sürüm.

### Değiştirildi
- Kod gönderim sınırının (PRM-KML-17, kişi başına / 15 dakika) varsayılanı 3 → **10**, ayarlanabilir aralık 1–10 → **1–15**; üyelik deneme sınırının (PRM-KML-18, TCKN başına / saat) varsayılanı 5 → **10**. UAT'de İK ile yapılan üyelik denemelerinde sınırlar çok çabuk engelliyordu. Onaylı gereksinimlerde (REQ-KMLK-038, 039) değişiklik talebidir; İK teyidi kabulde (#185)
- Ekran testlerinde yavaş CI makinesi için süre payı (#182)

---

## [0.2.0-rc.2] — 2026-10-04 · T3 Kimlik Yönetimi kabul adayı (2)

`v0.2.0-rc.1`'in yerine İK kabulüne sunulan sürüm (#160).

### Düzeltildi
- Kullanıcı kendi hesabını pasife alamaz; aktif kalan son sistem yöneticisinin hesabı da pasife alınamaz. Önceden tek yönetici kendi hesabını pasife alıp sistemi yönetilemez bırakabiliyordu (#138)

---

## [0.2.0-rc.1] — 2026-10-04 · T3 Kimlik Yönetimi kabul adayı

İK kabulüne (TEC.11) sunulan sürüm. Kabul planı: `docs/33061/TEC.11-gecerleme/T3-kabul-plani.md`.

### Eklendi
- **Personel verisi:** Kişi ve istihdam modeli; LOGO'dan salt okunur personel senkronizasyonu (#75, #76, #78)
- **Üyelik:** T.C. Kimlik Numarası, doğum tarihi ve kurumsal e-postayla LOGO kaydına karşı kimlik doğrulama; e-posta veya SMS ile doğrulama kodu; parola politikası (#84, #86, #88, #91)
- **Giriş ve oturum:** Kurumsal e-postayla giriş; tek aktif oturum; hareketsizlik ve toplam süre sınırı; hatalı girişte hesap kilidi (#94, #96)
- **Parola:** Parola sıfırlama, oturum içinde değişiklik, periyodik ve ilk girişte zorunlu değişim (parametreyle) (#98, #113)
- **İK hesap işlemleri:** Personel arama, hesabı pasife alma ve yeniden aktifleştirme (gerekçe zorunlu), parola oluşturma bağlantısı gönderme (#100, #105, #108)
- **Sistem yönetimi:** Parametre ekranı, kurumsal logo, iki adımlı doğrulama ve açılmadan önce etki uyarısı (#109, #111)
- **Denetim:** Kimlik olaylarının değiştirilemez güvenlik olayı kaydı; bildirim istisnası kancası (#119)
- **UAT ortamı:** Kurulum runbook'u, dağıtım betiği ve TLS (#38, #43). Dağıtım izlenebilir: yalnızca commit edilmiş ve GitHub'a gönderilmiş kod dağıtılır, imaj commit'i etiketinde taşır, her dağıtım kayda geçer (#125)
- **Kalite:** Uçtan uca testler (Playwright); her sistem gereksiniminin doğrulama kanıtı, PR inceleme onayı ve ön yüz bağımlılık güvenliği CI'da denetlenir (#122, #128, #146, #149)

### Düzeltildi
- Sayfa yenilemede oturumun kapanması ve sunucu saati farkı (#102)
- Davet bağlantısının jetonu açılışta kayboluyordu (#137)
- Girişteki en kısa yanıt süresi kaldırıldı; giriş artık gereksiz yere beklemiyor (#120)
- Kullanıcı iletileri: kısa parola iletisi gereken karakter sayısını söylüyor; teknik terimler çıkarıldı; doğrulama iletileri her durumda Türkçe (#152)

### Güvenlik
- API yalnızca HTTPS üzerinden gelen isteğe hizmet verir (#115)
- Günlüklerde kişisel veri, doğrulama kodu ve parola maskelenir; gerçek günlük dosyasıyla test edilir (#119)
- UAT'ye kaynak aktarımı `git archive` ile yapılır; geliştirici makinesindeki yerel ortam dosyaları sunucuya artık kopyalanmaz (#125)

---

## [0.1.0] — 2026-09-12 · A1 Teknik iskelet

Etiket 04.10.2026'da geriye dönük olarak A1 kapanış commit'ine (`065a7c3`) konmuştur (#125).

### Eklendi
- Proje doküman altyapısı ve 33061 kanıt klasör düzeni; 15 Mimari Karar Kaydı (ADR-0001 … ADR-0015)
- Vizyon ve kapsam belgesi, modül listesi ve bağımlılık haritası, proje planı, iş kırılım yapısı ve RACI matrisi
- Karar ve risk kayıt defterleri, paydaş listesi; mevcut sistem veri envanteri ve NetGSM incelemesi
- GitHub akış altyapısı: issue ve PR şablonları, katkı rehberi, CODEOWNERS, dal koruma telafi kontrolleri
- Katmanlı solution yapısı ve mimari testleri (#6)
- Veritabanı altyapısı, yapılandırma ve sır yönetimi (#8)
- Günlük altyapısı ve kişisel veri maskeleme; denetim izi ve değiştirilemezlik koruması; erişim kaydı (#10, #12, #14)
- Merkezi hata yönetimi (Problem Details), OpenAPI sözleşmesi, sağlık kontrolleri ve gözlemlenebilirlik (#16, #20, #22)
- CI kalite kapıları ve PR izlenebilirlik denetimi (#18, #24)
- Ön yüz iskeleti, OpenAPI'den tip üretimi ve ortak bileşenler (#26, #32)
- Docker imajları ve Compose yığınları (geliştirme ve UAT) (#30)

---

## Sürüm planı

Modül başına bir MINOR sürüm (`KR-097`). Numaralar kabul sırasına göre verilir.

| Sürüm | İçerik | Durum |
|---|---|---|
| `v0.1.0` | Teknik iskelet (A1) | Etiketlendi (geriye dönük) |
| `v0.2.0` | T3 Kimlik Yönetimi — ilk kullanıcı teslimi | **Kabul edildi** (13.10.2026); `v0.2.0-rc.5` ile aynı commit |
| `v0.3.0` | T1 Personel Yönetimi | Kabul adayı: `v0.3.0-rc.1` |
| `v0.4.0` … | A2'nin kalan modülleri (T2, T4, T5), ardından yatay altyapı (A3) ve iş modülleri (A4+); her biri kabul edildiğinde | Planlandı |
| `v1.0.0` | Üretime geçiş (AS) | Planlandı |
