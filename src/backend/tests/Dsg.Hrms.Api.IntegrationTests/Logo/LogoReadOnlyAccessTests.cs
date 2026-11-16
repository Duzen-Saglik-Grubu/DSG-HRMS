using System.Globalization;
using System.Security.Cryptography;
using Dsg.Hrms.Application.Personnel.Sync;
using Dsg.Hrms.Infrastructure.Logo;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Logging.Abstractions;
using Testcontainers.MsSql;

namespace Dsg.Hrms.Api.IntegrationTests.Logo;

/// <summary>
/// LOGO'ya yazmanin reddedildiginin <b>gercek SQL Server</b> uzerinde kanitlanmasi
/// (SYG-KMLK-002, 003, 012; <c>KR-003</c>, <c>KR-004</c>).
/// </summary>
/// <remarks>
/// <para>
/// Salt-okunur oturum, depodaki <c>docker/logo/read-only-login.sql</c> betiginin
/// KENDISI calistirilarak olusturulur. Boylece sinanan sey, uretimde kullanilan
/// betiktir; bir kopyasi degil.
/// </para>
/// <para>
/// SQL Server <b>Express</b> surumuyle calisir: ucretsizdir ve kosulsuz kullanilir
/// (<c>KR-025</c>). Canli LOGO ile ayni ana surum (2019).
/// </para>
/// <para>
/// Bu testler yazma yetkisinin <b>mekanizmasini</b> kanitlar. Canli oturumun
/// yetkilerini ise senkronizasyon her calismadan once, hicbir sey yazmadan denetler
/// (<see cref="LogoPersonnelSource.VerifyReadOnlyAccessAsync"/>).
/// </para>
/// <para>Test verisi SENTETIKTIR (KVKK).</para>
/// </remarks>
[System.Diagnostics.CodeAnalysis.SuppressMessage("Security", "CA2100", Justification = "Test SQL'i yalnizca bu siniftaki sabitlerden ve depodaki betik dosyalarindan uretilir; kullanici girdisi yoktur.")]
public sealed class LogoReadOnlyAccessTests : IAsyncLifetime
{
    private const string Database = "BORDRO";
    private const string ReaderLogin = "hrms_logo_reader";
    private const string ReaderPassword = "Okuyucu!Test2026";
    private const string WriterLogin = "hrms_logo_writer_control";
    private const string WriterPassword = "Yazici!Test2026";

    /// <summary>SQL Server "izin reddedildi" hata numarasi.</summary>
    private const int PermissionDenied = 229;

    /// <summary>SQL Server "nesne bulunamadi veya yetkiniz yok" hata numarasi (yetkisiz ALTER).</summary>
    private const int CannotFindObjectOrNoPermission = 1088;

    private readonly MsSqlContainer _container = new MsSqlBuilder("mcr.microsoft.com/mssql/server:2019-latest")
        .WithEnvironment("MSSQL_PID", "Express")
        .Build();

    public async Task InitializeAsync()
    {
        await _container.StartAsync();

        await ExecuteAsync(AdminConnection("master"), $"CREATE DATABASE [{Database}]");
        await ExecuteScriptAsync(AdminConnection(Database), await File.ReadAllTextAsync(TestFile("logo-test-schema.sql")));
        await SeedAsync();

        // URETIMDEKI betik, degiskenleri doldurularak calistirilir.
        var script = (await File.ReadAllTextAsync(TestFile("read-only-login.sql")))
            .Replace("$(LogoDatabase)", Database, StringComparison.Ordinal)
            .Replace("$(ReaderLogin)", ReaderLogin, StringComparison.Ordinal)
            .Replace("$(ReaderPassword)", ReaderPassword, StringComparison.Ordinal);
        await ExecuteScriptAsync(AdminConnection("master"), script);

        // Negatif kontrol: DENY'siz, yazma yetkili bir oturum. Yetki denetiminin gercekten
        // yetki tespit edebildigini gostermek icin.
        await ExecuteScriptAsync(AdminConnection(Database), $"""
            CREATE LOGIN [{WriterLogin}] WITH PASSWORD = N'{WriterPassword}', CHECK_POLICY = OFF;
            GO
            CREATE USER [{WriterLogin}] FOR LOGIN [{WriterLogin}];
            GO
            ALTER ROLE [db_datareader] ADD MEMBER [{WriterLogin}];
            ALTER ROLE [db_datawriter] ADD MEMBER [{WriterLogin}];
            GO
            """);
    }

    public async Task DisposeAsync() => await _container.DisposeAsync();

    // ------------------------------------------------------------------ SYG-KMLK-003

    [Theory]
    [InlineData("INSERT INTO LH_001_PERSON (LREF, CODE, TTFNO, INDATE, FIRMNR) VALUES (999, '99999', '', '2020-01-01', 1)")]
    [InlineData("UPDATE LH_001_PERSON SET NAME = 'Degisti' WHERE LREF = 1")]
    [InlineData("DELETE FROM LH_001_PERSON WHERE LREF = 1")]
    [InlineData("UPDATE LH_001_CONTACT SET EXP1 = 'x@duzen.com.tr' WHERE LREF = 10")]
    [InlineData("INSERT INTO L_CAPIFIRM (NR, NAME) VALUES (99, 'Yeni Firma')")]
    [InlineData("UPDATE LH_001_ASSIGN SET WAGE = 0")]
    public async Task Read_only_login_cannot_write(string statement)
    {
        // KR-003: LOGO'ya yazma, guncelleme ve silme KESINLIKLE yapilamaz.
        var ex = await Should.ThrowAsync<SqlException>(() => ExecuteAsync(ReaderConnection(), statement));

        ex.Number.ShouldBe(PermissionDenied);
        (await CountAsync("SELECT COUNT(*) FROM LH_001_PERSON")).ShouldBe(3);
        (await ScalarAsync("SELECT NAME FROM LH_001_PERSON WHERE LREF = 1")).ShouldBe("Ahmet");
    }

    [Fact]
    public async Task Read_only_login_cannot_alter_the_schema()
    {
        var ex = await Should.ThrowAsync<SqlException>(() =>
            ExecuteAsync(ReaderConnection(), "ALTER TABLE LH_001_PERSON ADD HRMS_KOLON int NULL"));

        // SQL Server yetkisiz ALTER icin 229 degil 1088 doner ("nesne bulunamadi veya
        // yetkiniz yok"): nesnenin varligini da ele vermemek icin. Asil kanit, kolonun
        // EKLENMEMIS olmasidir.
        ex.Number.ShouldBeOneOf(PermissionDenied, CannotFindObjectOrNoPermission);
        (await CountAsync(
            "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'LH_001_PERSON' AND COLUMN_NAME = 'HRMS_KOLON'"))
            .ShouldBe(0);
    }

    [Fact]
    public async Task Read_only_login_can_read()
    {
        (await CountAsync("SELECT COUNT(*) FROM LH_001_PERSON", ReaderConnection())).ShouldBe(3);
    }

    [Fact]
    public async Task Logo_context_refuses_to_save_even_on_a_writable_connection()
    {
        // Ikinci kilit veritabanindan BAGIMSIZDIR: DENY bir gun kaldirilsa bile baglam
        // yazmaz.
        await using var context = CreateContext(AdminConnection(Database));

        await Should.ThrowAsync<InvalidOperationException>(() => context.SaveChangesAsync());
        Should.Throw<InvalidOperationException>(() => context.SaveChanges());
    }

    // ------------------------------------------------------------------ yetki denetimi

    [Fact]
    public async Task Access_check_confirms_the_read_only_login()
    {
        var result = await WithSourceAsync(ReaderConnection(), source => source.VerifyReadOnlyAccessAsync(CancellationToken.None));

        result.IsReadOnly.ShouldBeTrue();
        result.GrantedWritePermissions.ShouldBeEmpty();
    }

    [Fact]
    public async Task Access_check_detects_a_writable_login()
    {
        // Negatif kontrol: denetim her seye "salt okunur" demiyor, yetkiyi gercekten goruyor.
        var result = await WithSourceAsync(WriterConnection(), source => source.VerifyReadOnlyAccessAsync(CancellationToken.None));

        result.IsReadOnly.ShouldBeFalse();
        result.GrantedWritePermissions.ShouldContain("LH_001_PERSON:INSERT");
        result.GrantedWritePermissions.ShouldContain("LH_001_PERSON:UPDATE");
        result.GrantedWritePermissions.ShouldContain("LH_001_PERSON:DELETE");
    }

    [Fact]
    public async Task Access_check_writes_nothing()
    {
        await WithSourceAsync(WriterConnection(), source => source.VerifyReadOnlyAccessAsync(CancellationToken.None));

        (await CountAsync("SELECT COUNT(*) FROM LH_001_PERSON")).ShouldBe(3);
    }

    // ------------------------------------------------------------------ SYG-KMLK-012

    [Fact]
    public async Task Schema_check_accepts_the_expected_schema()
    {
        var result = await WithSourceAsync(ReaderConnection(), source => source.VerifySchemaAsync(CancellationToken.None));

        result.IsCompatible.ShouldBeTrue(string.Join("; ", result.Problems));
    }

    [Fact]
    public async Task Schema_check_detects_a_changed_type_and_a_missing_column()
    {
        // Sapma ayri bir veritabaninda uretilir; diger testlerin semasi bozulmaz.
        const string driftDb = "BORDRO_SAPMA";
        await ExecuteAsync(AdminConnection("master"), $"CREATE DATABASE [{driftDb}]");
        await ExecuteScriptAsync(AdminConnection(driftDb), await File.ReadAllTextAsync(TestFile("logo-test-schema.sql")));
        await ExecuteAsync(AdminConnection(driftDb), "ALTER TABLE LH_001_PERSON ALTER COLUMN TTFNO nvarchar(21) NULL");
        await ExecuteAsync(AdminConnection(driftDb), "ALTER TABLE LH_001_CONTACT DROP COLUMN TYP");

        var result = await WithSourceAsync(AdminConnection(driftDb), source => source.VerifySchemaAsync(CancellationToken.None));

        result.IsCompatible.ShouldBeFalse();
        result.Problems.ShouldContain("LH_001_PERSON.TTFNO: tip nvarchar, beklenen varchar");
        result.Problems.ShouldContain("LH_001_CONTACT.TYP: bulunamadi");
    }

    // ------------------------------------------------------------------ okuma

    [Fact]
    public async Task Cards_are_read_and_mapped()
    {
        var records = await WithSourceAsync(ReaderConnection(), source => source.GetAllAsync(CancellationToken.None));

        records.Count.ShouldBe(3);

        var first = records.Single(r => r.LogoRef == 1);
        first.RegistryCode.ShouldBe("00001");               // bosluklar atildi
        first.NationalId.ShouldBe(NationalId(1));
        first.FirstName.ShouldBe("Ahmet");
        first.BirthDate.ShouldBe(new DateOnly(1985, 4, 12));
        first.HireDate.ShouldBe(new DateOnly(2020, 1, 1));
        first.TerminationDate.ShouldBeNull();
        first.FirmNumber.ShouldBe((short)1);
        first.FirmName.ShouldBe("Duzen Laboratuvarlar");

        // Kaynak sirasi LREF'tir; ekleme sirasi degil. Senkronizasyon ilkini kullanir.
        first.Emails.ShouldBe(["ilk@duzen.com.tr", "ikinci@duzen.com.tr"]);
        first.MobilePhones.ShouldBe(["0532 123 45 67"]);

        var left = records.Single(r => r.LogoRef == 2);
        left.TerminationDate.ShouldBe(new DateOnly(2024, 6, 30));
        left.NationalId.ShouldBeNull();                     // bos TCKN null olur
        left.Emails.ShouldBeEmpty();                        // tur 1 kayit alinmaz

        records.Single(r => r.LogoRef == 3).FirmName.ShouldBeNull(); // firma listesinde yok
    }

    [Fact]
    public async Task Details_are_read_and_mapped()
    {
        // SYG-PERS-003: kart basina genel bilgiler ve adres; sube ve birim tanimlari.
        // SYG-PERS-002: T1 sorgusu da ILogoPersonnelSource uzerinden, T3'un salt okunur oturumuyla calisir.
        // SYG-PERS-004: din tablosunda olsa da okunmaz (model eslemez). SYG-PERS-005: ozel
        // nitelikli senkronizasyon kapaliyken kan grubu da okunmaz.
        var commands = new List<string>();
        var details = await WithSourceAsync(ReaderConnection(), source => source.GetDetailsAsync(CancellationToken.None), log: commands.Add);

        commands.ShouldNotBeEmpty();
        commands.ShouldAllBe(command => !command.Contains("BLOODGROUP", StringComparison.OrdinalIgnoreCase));
        details.Profiles.ShouldAllBe(profile => profile.BloodGroup == null);

        details.Profiles.Count.ShouldBe(3);
        details.Profiles.Single(p => p.LogoRef == 1).ShouldBe(
            new LogoProfileRecord(1, Sex: 2, PreviousSurname: "Demir", MaritalStatus: 1, EducationName: "Lisans", Address: "Ornek Mah. 1. Sok. No: 2 Cankaya"));
        details.Profiles.Single(p => p.LogoRef == 2).ShouldBe(
            new LogoProfileRecord(2, Sex: null, PreviousSurname: null, MaritalStatus: null, EducationName: null, Address: "sabit hat"));
        details.Profiles.Single(p => p.LogoRef == 3).ShouldBe(
            new LogoProfileRecord(3, Sex: 1, PreviousSurname: null, MaritalStatus: 4, EducationName: null, Address: null));

        details.Branches.ShouldBe([new LogoUnitRecord(1, 0, "Merkez", "Ankara")]);
        details.Departments.ShouldBe([new LogoUnitRecord(1, 7, "Bilgi Islem", null)]);

        // SYG-PERS-018: tarih aralikli nitelikler; SGK meslegi tanim tablosundan (TYP = -44).
        details.Assignments.Single(a => a.LogoRef == 1).ShouldBe(
            new LogoAssignmentRecord(1, 1, BranchNumber: 0, DepartmentNumber: 7, TitleCode: "1", StatusCode: "A", OccupationCode: "2511.01", OccupationName: "Programci"));
        details.Assignments.Single(a => a.LogoRef == 2).ShouldBe(
            new LogoAssignmentRecord(2, 2, null, null, null, null, null, null));

        // #425, KR-147: gorevlendirme gecmisi; yalnizca tarih, firma, sube, birim ve unvan. Ucret okunmaz.
        commands.ShouldAllBe(command => !command.Contains("WAGE", StringComparison.OrdinalIgnoreCase));
        details.History.ShouldBe([
            new LogoAssignmentHistoryRecord(1, new DateOnly(2020, 1, 1), new DateOnly(2023, 5, 31), 1, 0, 7, null),
            new LogoAssignmentHistoryRecord(1, new DateOnly(2023, 6, 1), null, 1, 0, 7, "1"),
            new LogoAssignmentHistoryRecord(2, new DateOnly(2019, 5, 1), new DateOnly(2024, 6, 30), 2, 1, null, null),
        ]);
    }

    [Fact]
    public async Task Blood_group_is_read_only_when_special_category_sync_is_enabled()
    {
        // SYG-PERS-005 (KR-125): UAT ve uretimde acik. Kartin kendi satirinin (yakinlik 0) kimlik
        // ek bilgisinden okunur; es satirinin kan grubu (501) kullanilmaz. Gecersiz kod okunmaz.
        await ExecuteAsync(AdminConnection(Database), """
            INSERT INTO LH_001_PERIDINF (LREF, EXSURNAME, BLOODGROUP, RELIGION) VALUES (502, NULL, 9, NULL);
            UPDATE LH_001_FAMILY SET IDREF = 502 WHERE LREF = 102;
            """);
        var enabled = new LogoOptions { SyncSpecialCategoryData = true };

        var details = await WithSourceAsync(ReaderConnection(), source => source.GetDetailsAsync(CancellationToken.None), enabled);

        details.Profiles.Single(p => p.LogoRef == 1).BloodGroup.ShouldBe((short)3);
        details.Profiles.Single(p => p.LogoRef == 2).BloodGroup.ShouldBeNull(); // aile satiri yok
        details.Profiles.Single(p => p.LogoRef == 3).BloodGroup.ShouldBeNull(); // 9 gecersiz kod
    }

    [Fact]
    public async Task Photo_digests_are_computed_in_logo_and_images_are_read_only_on_request()
    {
        // SYG-PERS-014, ADR-0021 §5: ozet sunucuda hesaplanir; goruntu yalnizca istenen kartlar
        // icin okunur. Es satiri (yakinlik 1) ve bos goruntu (0 bayt) fotograf degildir.
        byte[] own = [0xFF, 0xD8, 0xFF, 0xE0, 0x01, 0x02, 0x03];
        byte[] spouse = [0x89, 0x50, 0x4E, 0x47, 0x09];
        await ExecuteAsync(AdminConnection(Database), $"""
            UPDATE LH_001_FAMILY SET LDATA = 0x{Convert.ToHexString(own)} WHERE LREF = 100;
            UPDATE LH_001_FAMILY SET LDATA = 0x{Convert.ToHexString(spouse)} WHERE LREF = 101;
            UPDATE LH_001_FAMILY SET LDATA = 0x WHERE LREF = 102;
            """);
        var hash = Convert.ToHexString(SHA256.HashData(own));

        var digests = await WithSourceAsync(ReaderConnection(), source => source.GetPhotoDigestsAsync(CancellationToken.None));
        digests.ShouldBe([new LogoPhotoDigest(1, hash)]);

        var photos = await WithSourceAsync(ReaderConnection(), source => source.GetPhotosAsync([1, 3], CancellationToken.None));
        var photo = photos.ShouldHaveSingleItem();
        photo.LogoRef.ShouldBe(1);
        photo.Hash.ShouldBe(hash);
        photo.Data.ShouldBe(own);

        (await WithSourceAsync(ReaderConnection(), source => source.GetPhotosAsync([], CancellationToken.None))).ShouldBeEmpty();
    }

    [Fact]
    public async Task Unreachable_logo_becomes_a_source_unavailable_error()
    {
        var unreachable = new SqlConnectionStringBuilder
        {
            DataSource = "127.0.0.1,1",
            InitialCatalog = Database,
            UserID = ReaderLogin,
            Password = ReaderPassword,
            ConnectTimeout = 2,
            TrustServerCertificate = true,
        }.ConnectionString;

        await Should.ThrowAsync<LogoUnavailableException>(() =>
            WithSourceAsync(unreachable, source => source.VerifyReadOnlyAccessAsync(CancellationToken.None), retry: false));
    }

    // ------------------------------------------------------------------ yardimcilar

    private async Task SeedAsync()
    {
        var sql = string.Create(CultureInfo.InvariantCulture, $"""
            INSERT INTO L_CAPIFIRM (NR, NAME) VALUES (1, 'Duzen Laboratuvarlar'), (2, 'Zeytinim');

            INSERT INTO LH_001_PERSON (LREF, CODE, TTFNO, NAME, SURNAME, BIRTHDATE, INDATE, OUTDATE, FIRMNR) VALUES
                (1, '  00001 ', '{NationalId(1)}', 'Ahmet', 'Yilmaz', '1985-04-12', '2020-01-01', NULL, 1),
                (2, '00002', '', 'Ayse', 'Demir', '1990-02-03', '2019-05-01', '2024-06-30', 2),
                (3, '00003', '{NationalId(3)}', 'Mehmet', 'Kaya', '1988-08-08', '2021-03-01', NULL, 9);

            -- LREF sirasi ekleme sirasindan FARKLI: kaynak sirasi LREF olmali.
            INSERT INTO LH_001_CONTACT (LREF, CARDREF, TYP, EXP1) VALUES
                (20, 1, 6, 'ikinci@duzen.com.tr'),
                (10, 1, 6, 'ilk@duzen.com.tr'),
                (30, 1, 3, '0532 123 45 67'),
                (40, 2, 1, 'sabit hat'),
                (50, 2, 6, '   '),
                (60, 1, 1, 'Ornek Mah. 1. Sok.'),
                (61, 1, 1, 'Ikinci adres satiri sonraki LREF');
            UPDATE LH_001_CONTACT SET EXP2 = 'No: 2 Cankaya' WHERE LREF = 60;

            UPDATE LH_001_PERSON SET SEX = 2, EDUCATION = 3, TITLE = ' 1 ', SPECODE = 'A', JOBREF = 3, LOCNR = 0, DEPTNR = 7 WHERE LREF = 1;
            UPDATE LH_001_PERSON SET SEX = 1, EDUCATION = 99 WHERE LREF = 3;

            -- Kartin kendi satiri yakinlik 0; es satiri (1) okunmaz. Din OKUNMAZ; kan grubu yalnizca ayar aciksa.
            INSERT INTO LH_001_FAMILY (LREF, PERREF, IDREF, RELATION, STATUS) VALUES
                (100, 1, 500, 0, 1),
                (101, 1, 501, 1, 2),
                (102, 3, NULL, 0, 4);
            INSERT INTO LH_001_PERIDINF (LREF, EXSURNAME, BLOODGROUP, RELIGION) VALUES
                (500, 'Demir', 3, 'okunmaz'),
                (501, 'Es soyadi', 1, NULL);

            INSERT INTO LH_001_TYPEDEF (LREF, TYP, NR, EXP, DESC_) VALUES
                (1, -5, 3, 'Lisans', NULL),
                (2, -44, 3, '2511.01', 'Programci');

            INSERT INTO L_CAPIDIV (LOGICALREF, FIRMNR, NR, NAME, CITY) VALUES
                (1, 1, 0, 'Merkez', 'Ankara'),
                (2, 2, 1, '   ', NULL);
            INSERT INTO L_CAPIDEPT (LOGICALREF, FIRMNR, NR, NAME) VALUES
                (1, 1, 7, 'Bilgi Islem');

            -- Gorevlendirme gecmisi (#425): ayni gun baslayan satirlarda LNNR sirasi; firma 0 satiri
            -- (LOGO'nun cikis sonrasi satiri) okunmaz; ucret (WAGE) hicbir sorguya girmez.
            INSERT INTO LH_001_ASSIGN (LREF, PERREF, LNNR, BEGDATE, ENDDATE, FIRMNR, LOCNR, DEPTNR, PERTITLE, WAGE) VALUES
                (900, 1, 2, '2023-06-01', NULL, 1, 0, 7, ' 1 ', 50000),
                (901, 1, 1, '2020-01-01', '2023-05-31', 1, 0, 7, '', 40000),
                (902, 2, 1, '2019-05-01', '2024-06-30', 2, 1, NULL, NULL, 30000),
                (903, 2, 2, '2024-07-01', NULL, 0, 0, 0, NULL, NULL),
                (904, NULL, 1, '2020-01-01', NULL, 1, 0, 7, NULL, NULL);
            """);
        await ExecuteAsync(AdminConnection(Database), sql);
    }

    private string AdminConnection(string database) =>
        new SqlConnectionStringBuilder(_container.GetConnectionString())
        {
            InitialCatalog = database,
            TrustServerCertificate = true,
        }.ConnectionString;

    private string ReaderConnection() => LoginConnection(ReaderLogin, ReaderPassword);

    private string WriterConnection() => LoginConnection(WriterLogin, WriterPassword);

    private string LoginConnection(string login, string password) =>
        new SqlConnectionStringBuilder(_container.GetConnectionString())
        {
            InitialCatalog = Database,
            UserID = login,
            Password = password,
            TrustServerCertificate = true,
        }.ConnectionString;

    private static LogoDbContext CreateContext(string connectionString, bool retry = true, Action<string>? log = null) =>
        new(new DbContextOptionsBuilder<LogoDbContext>()
            .LogTo(log ?? (_ => { }), [RelationalEventId.CommandExecuting])
            .UseSqlServer(connectionString, sql =>
            {
                if (retry)
                {
                    sql.EnableRetryOnFailure(3);
                }
            })
            .Options);

    /// <summary>Kaynagi olusturur, islemi calistirir ve baglami kapatir.</summary>
    private static async Task<T> WithSourceAsync<T>(
        string connectionString,
        Func<LogoPersonnelSource, Task<T>> action,
        LogoOptions? options = null,
        bool retry = true,
        Action<string>? log = null)
    {
        await using var context = CreateContext(connectionString, retry, log);
        return await action(new LogoPersonnelSource(context, options ?? new LogoOptions(), NullLogger<LogoPersonnelSource>.Instance));
    }

    private static string TestFile(string name) => Path.Combine(AppContext.BaseDirectory, "Logo", name);

    private static async Task ExecuteAsync(string connectionString, string sql)
    {
        await using var connection = new SqlConnection(connectionString);
        await connection.OpenAsync();
        await using var command = new SqlCommand(sql, connection);
        await command.ExecuteNonQueryAsync();
    }

    /// <summary>"GO" ile ayrilmis toplu isleri sirayla calistirir (sqlcmd gibi).</summary>
    private static async Task ExecuteScriptAsync(string connectionString, string script)
    {
        await using var connection = new SqlConnection(connectionString);
        await connection.OpenAsync();

        var batches = System.Text.RegularExpressions.Regex.Split(script, @"^\s*GO\s*$",
            System.Text.RegularExpressions.RegexOptions.Multiline | System.Text.RegularExpressions.RegexOptions.IgnoreCase);

        foreach (var batch in batches.Where(b => !string.IsNullOrWhiteSpace(StripComments(b))))
        {
            await using var command = new SqlCommand(batch, connection);
            await command.ExecuteNonQueryAsync();
        }
    }

    private static string StripComments(string batch) =>
        string.Join('\n', batch.Split('\n').Where(line => !line.TrimStart().StartsWith("--", StringComparison.Ordinal)));

    private async Task<int> CountAsync(string sql, string? connectionString = null) =>
        Convert.ToInt32(await ScalarAsync(sql, connectionString), CultureInfo.InvariantCulture);

    private async Task<object?> ScalarAsync(string sql, string? connectionString = null)
    {
        await using var connection = new SqlConnection(connectionString ?? AdminConnection(Database));
        await connection.OpenAsync();
        await using var command = new SqlCommand(sql, connection);
        return await command.ExecuteScalarAsync();
    }

    private static string NationalId(int index)
    {
        var firstNine = (100000000 + index).ToString(CultureInfo.InvariantCulture);
        var d = firstNine.Select(c => c - '0').ToArray();
        var tenth = ((((d[0] + d[2] + d[4] + d[6] + d[8]) * 7) - (d[1] + d[3] + d[5] + d[7])) % 10 + 10) % 10;
        var eleventh = (d.Sum() + tenth) % 10;
        return $"{firstNine}{tenth}{eleventh}";
    }
}
