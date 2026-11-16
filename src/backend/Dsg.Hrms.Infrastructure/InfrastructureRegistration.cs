using Dsg.Hrms.Application.Audit;
using Dsg.Hrms.Application.Common.Abstractions;
using Dsg.Hrms.Application.Common.Configuration;
using Dsg.Hrms.Application.Common.Reports;
using Dsg.Hrms.Application.Identity.Accounts;
using Dsg.Hrms.Application.Identity.Authorization;
using Dsg.Hrms.Application.Identity.Invitations;
using Dsg.Hrms.Application.Identity.Passwords;
using Dsg.Hrms.Application.Identity.Registration;
using Dsg.Hrms.Application.Identity.Sessions;
using Dsg.Hrms.Application.Identity.Verification;
using Dsg.Hrms.Application.Notifications;
using Dsg.Hrms.Application.Notifications.Inbox;
using Dsg.Hrms.Application.Personnel.Access;
using Dsg.Hrms.Application.Personnel.Cards;
using Dsg.Hrms.Application.Personnel.Corrections;
using Dsg.Hrms.Application.Personnel.Duties;
using Dsg.Hrms.Application.Personnel.EmergencyContacts;
using Dsg.Hrms.Application.Personnel.Export;
using Dsg.Hrms.Application.Personnel.History;
using Dsg.Hrms.Application.Personnel.Listing;
using Dsg.Hrms.Application.Personnel.Marriage;
using Dsg.Hrms.Application.Personnel.Protection;
using Dsg.Hrms.Application.Personnel.Quality;
using Dsg.Hrms.Application.Personnel.Ranking;
using Dsg.Hrms.Application.Personnel.Sync;
using Dsg.Hrms.Application.Reference;
using Dsg.Hrms.Application.Settings;
using Dsg.Hrms.Infrastructure.Audit;
using Dsg.Hrms.Infrastructure.Configuration;
using Dsg.Hrms.Infrastructure.Data;
using Dsg.Hrms.Infrastructure.Data.Interceptors;
using Dsg.Hrms.Infrastructure.Identity;
using Dsg.Hrms.Infrastructure.Identity.Passwords;
using Dsg.Hrms.Infrastructure.Logo;
using Dsg.Hrms.Infrastructure.Notifications;
using Dsg.Hrms.Infrastructure.Personnel;
using Dsg.Hrms.Infrastructure.Personnel.Protection;
using Dsg.Hrms.Infrastructure.Reference;
using Dsg.Hrms.Infrastructure.Reports;
using Dsg.Hrms.Infrastructure.Settings;
using Dsg.Hrms.Infrastructure.Time;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using Polly;

namespace Dsg.Hrms.Infrastructure;

/// <summary>
/// Altyapi katmaninin bagimlilik kaydi.
/// </summary>
/// <remarks>
/// Api katmani Infrastructure'a YALNIZCA bu nokta uzerinden dokunur (ADR-0002).
/// </remarks>
public static class InfrastructureRegistration
{
    /// <summary>Altyapi servislerini kaydeder.</summary>
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        ArgumentNullException.ThrowIfNull(services);
        ArgumentNullException.ThrowIfNull(configuration);
        ArgumentNullException.ThrowIfNull(environment);

        services.AddValidatedOptions<DatabaseOptions>(configuration, DatabaseOptions.SectionName);

        services.AddSingleton<IDateTimeProvider, SystemDateTimeProvider>();
        services.AddScoped<AuditFieldsInterceptor>();
        services.AddScoped<AuditTrailInterceptor>();
        services.AddScoped<IAccessLogger, AccessLogger>();
        services.AddScoped<SessionEndAuditInterceptor>();
        services.AddScoped<ISecurityEventLog, SecurityEventLog>();

        AddDatabase(services, configuration, environment);
        AddSystemParameters(services, configuration);
        AddPersonnelSync(services, configuration);
        AddNotifications(services, configuration);
        AddVerificationCodes(services, configuration);

        return services;
    }

    private static void AddSystemParameters(IServiceCollection services, IConfiguration configuration)
    {
        // Yapilandirmadaki parametre degerleri ve sifreleme anahtari ACILISTA dogrulanir
        // (ADR-0008 §4); gecersiz bir deger ilk kullanildigi anda degil simdi fark edilir.
        SystemParameters.ValidateConfiguration(configuration);
        var protection = OptionsRegistration.ReadAndValidate<SecretProtectionOptions>(
            configuration, SecretProtectionOptions.SectionName);

        services.AddSingleton<ISecretProtector>(new AesGcmSecretProtector(protection));
        services.AddSingleton<SystemParameters>();
        services.AddSingleton<ISystemParameters>(provider => provider.GetRequiredService<SystemParameters>());
        services.AddScoped<ISystemParameterEditor, SystemParameterEditor>();

        // Kurumsal logo (PRM-GRN-01, SYG-KMLK-069).
        services.AddScoped<IBrandLogoStore, BrandLogoStore>();
        services.AddScoped<BrandingService>();
    }

    private static void AddNotifications(IServiceCollection services, IConfiguration configuration)
    {
        var options = OptionsRegistration.ReadAndValidate<NotificationOptions>(configuration, NotificationOptions.SectionName);
        services.AddSingleton(options);

        services.AddSingleton<InMemoryNotificationDispatch>();
        services.AddSingleton<INotificationDispatch>(provider => provider.GetRequiredService<InMemoryNotificationDispatch>());
        services.AddHostedService<NotificationDispatcher>();

        // Zaman asimi ADR-0012 §5 geregi 10 saniye. Yeniden deneme burada DEGIL,
        // dagiticidadir: SMTP'yi de kapsamali ve NetGSM uygulama kodlarina (80) gore
        // karar vermelidir.
        services.AddHttpClient<NetGsmSmsSender>(client => client.BaseAddress = NetGsmSmsSender.BaseAddress)
            .AddResilienceHandler("netgsm", pipeline => pipeline.AddTimeout(TimeSpan.FromSeconds(10)));
        services.AddTransient<ISmsSender>(provider => provider.GetRequiredService<NetGsmSmsSender>());

        services.AddTransient<SmtpEmailSender>();
        services.AddTransient<IEmailSender>(provider => provider.GetRequiredService<SmtpEmailSender>());

        services.AddSingleton<INotificationChannelProbe, NotificationChannelProbe>();
    }

    private static void AddVerificationCodes(IServiceCollection services, IConfiguration configuration)
    {
        var options = OptionsRegistration.ReadAndValidate<CodeHashOptions>(configuration, CodeHashOptions.SectionName);

        var hasher = new HmacVerificationCodeHasher(options);
        services.AddSingleton<IVerificationCodeHasher>(hasher);
        services.AddSingleton<IIdentifierHasher>(hasher);
        services.AddScoped<IVerificationCodeStore, VerificationCodeStore>();
        services.AddScoped<VerificationCodeService>();

        // Uyelik ve parola (SYG-KMLK-013…021, 044, 045, 049).
        services.AddSingleton<ICommonPasswordList, EmbeddedCommonPasswordList>();
        services.AddSingleton<IPasswordHasher, Pbkdf2PasswordHasher>();
        services.AddScoped<PasswordPolicy>();
        services.AddScoped<IRegistrationStore, RegistrationStore>();
        services.AddScoped<RegistrationService>();

        // Giris ve oturum (SYG-KMLK-031…043). Erisim jetonu ureticisi API katmanindadir:
        // imzalama ve dogrulama ayni kimlik dogrulama yapilandirmasini kullanir.
        services.AddScoped<ISessionStore, SessionStore>();
        services.AddScoped<SessionService>();
        services.AddScoped<ITwoFactorImpactStore, TwoFactorImpactStore>();
        services.AddScoped<TwoFactorImpactService>();

        // Eylem yetkisi (ADR-0007 §1, SYG-KMLK-074). Ilk sistem yoneticileri yapilandirmadan
        // okunur ve ACILISTA dogrulanir: gecersiz bir adres ilk giriste degil simdi fark edilir.
        services.AddSingleton(OptionsRegistration.ReadAndValidate<AccessControlOptions>(configuration, AccessControlOptions.SectionName));
        services.AddScoped<IAccessControlStore, AccessControlStore>();
        services.AddScoped<AccessControlService>();

        // IK hesap islemleri (SYG-KMLK-057, 073).
        services.AddScoped<IAccountAdministrationStore, AccountAdministrationStore>();
        services.AddScoped<AccountAdministrationService>();

        // IK davet baglantisi (SYG-KMLK-051…053).
        services.AddScoped<IInvitationStore, InvitationStore>();
        services.AddScoped<InvitationService>();
    }

    private static void AddPersonnelSync(IServiceCollection services, IConfiguration configuration)
    {
        services.AddValidatedOptions<PersonnelSyncOptions>(configuration, PersonnelSyncOptions.SectionName);

        // Uygulama katmani IOptions paketine bagimli degildir; secenek nesnesi dogrudan verilir.
        services.AddSingleton(provider => provider.GetRequiredService<IOptions<PersonnelSyncOptions>>().Value);

        // Referans veri cekirdegi (ADR-0022 §1, SYG-PERS-072).
        services.AddScoped<IReferenceDefinitionStore, ReferenceDefinitionStore>();
        services.AddScoped<ReferenceDefinitionService>();

        // Kisi okumalari: kapsam ve tek giris noktasi (ADR-0019 §1, SYG-PERS-050).
        services.AddScoped<ICurrentUserScope, CurrentUserScope>();
        services.AddScoped<IPersonnelQuery, PersonnelQuery>();
        services.AddScoped<PersonCardService>();
        services.AddScoped<PersonListService>();
        services.AddScoped<IPersonFilterOptionsQuery, PersonFilterOptionsQuery>();
        services.AddScoped<PersonExportService>();
        services.AddScoped<DataQualityService>();
        services.AddScoped<IDataQualityQuery, DataQualityQuery>();

        // Dis aktarma yazicilari (ADR-0014; KR-131): Excel ClosedXML, PDF SkiaSharp.
        services.AddSingleton<IReportWriter, ExcelReportWriter>();
        services.AddSingleton<IReportWriter, PdfReportWriter>();

        // Gorev girisi (SYG-PERS-042) ve elle sicil sirasi (SYG-PERS-080).
        services.AddScoped<IDutyStore, DutyStore>();
        services.AddScoped<DutyService>();
        services.AddScoped<IEmploymentRankStore, EmploymentRankStore>();
        services.AddScoped<EmploymentOrderService>();
        services.AddScoped<EmploymentHistoryService>();
        services.AddScoped<IEmergencyContactStore, EmergencyContactStore>();
        services.AddScoped<EmergencyContactService>();
        services.AddScoped<IMarriageStore, MarriageStore>();
        services.AddScoped<MarriageService>();
        services.AddScoped<IPersonalDataKeyStore, PersonalDataKeyStore>();
        services.AddScoped<PersonalDataKeyService>();
        services.AddScoped<IAuditLogQuery, AuditLogQuery>();
        services.AddScoped<AuditLogService>();

        // "IK'ya bildir" ve uygulama ici bildirim kutusu (ADR-0022 §3, SYG-PERS-045…049).
        services.AddScoped<ICorrectionStore, CorrectionStore>();
        services.AddScoped<CorrectionService>();
        services.AddScoped<IInboxStore, InboxStore>();
        services.AddScoped<InboxService>();

        services.AddScoped<IPersonnelSyncStore, PersonnelSyncStore>();

        // Ozel nitelikli veri anahtari ZORUNLUDUR (SYG-PERS-061, ADR-0020 §2): tanimsiz veya
        // gecersizse uygulama acilmaz. Hata iletisi anahtarin degerini icermez.
        var protection = OptionsRegistration.ReadAndValidate<PersonalDataProtectionOptions>(
            configuration, PersonalDataProtectionOptions.SectionName);
        services.AddSingleton(new PersonalDataProtector(protection));
        services.AddScoped<IPersonnelSyncStatus, PersonnelSyncStatus>();
        services.AddScoped<IPersonnelSyncAlertStore, PersonnelSyncAlertStore>();
        services.AddScoped<IPersonnelSyncAlerts, PersonnelSyncAlerts>();

        // E-postadaki baglanti icin; arka plan isinde istek olmadigindan yalnizca yapilandirmadan
        // gelir. Tanimli degilse e-postada baglanti yerine menudeki yeri yazar (KR-134).
        var publicBaseUrl = configuration["Identity:PublicBaseUrl"];
        services.AddSingleton(new PersonnelSyncAlertOptions(
            Uri.TryCreate(publicBaseUrl?.TrimEnd('/') + PersonnelSyncAlertOptions.SyncPagePath, UriKind.Absolute, out var syncPage)
            && !string.IsNullOrWhiteSpace(publicBaseUrl) ? syncPage : null));
        services.AddScoped<PersonnelSyncService>();
        services.AddSingleton<IPhotoThumbnailer, SkiaPhotoThumbnailer>();

        AddLogo(services, configuration);

        services.AddSingleton<PersonnelSyncTrigger>();
        services.AddSingleton<IPersonnelSyncTrigger>(provider => provider.GetRequiredService<PersonnelSyncTrigger>());
        services.AddHostedService<PersonnelSyncWorker>();
    }

    private static void AddLogo(IServiceCollection services, IConfiguration configuration)
    {
        var logo = OptionsRegistration.ReadAndValidate<LogoOptions>(configuration, LogoOptions.SectionName);
        services.AddSingleton(logo);

        // LOGO erisimi YALNIZCA bu baglam ve LogoPersonnelSource uzerinden yapilir
        // (ADR-0003 §2). Mimari testi, Logo klasoru disinda SQL Server bagimliligi
        // olmadigini denetler.
        services.AddDbContext<LogoDbContext>(builder =>
        {
            void ConfigureSqlServer(Microsoft.EntityFrameworkCore.Infrastructure.SqlServerDbContextOptionsBuilder sql)
            {
                sql.CommandTimeout(logo.CommandTimeoutSeconds);

                // Yalnizca okuma yapildigi icin gecici hatalarda yeniden deneme guvenlidir.
                sql.EnableRetryOnFailure(3);
            }

            // Baglanti tanimli degilse baglam kurulur ama KULLANILMAZ: zamanlayici
            // calismaz. Bos dizeyle kurmak yerine dizesiz kurulur ki yanlislikla
            // kullanilirsa anlasilir bir hata versin.
            if (logo.IsConfigured)
            {
                builder.UseSqlServer(logo.ConnectionString, ConfigureSqlServer);
            }
            else
            {
                builder.UseSqlServer(ConfigureSqlServer);
            }
        });

        services.AddScoped<ILogoPersonnelSource, LogoPersonnelSource>();
    }

    private static void AddDatabase(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        // Secenekler burada ERKENDEN okunur ve dogrulanir: baglanti dizesi eksikse
        // uygulama servis saglayici kurulmadan once, anlasilir bir mesajla durur.
        var options = OptionsRegistration.ReadAndValidate<DatabaseOptions>(
            configuration, DatabaseOptions.SectionName);

        OptionsRegistration.EnsureProductionSafety(environment, options.DetailedLoggingEnabled);

        void Configure(IServiceProvider provider, DbContextOptionsBuilder builder)
        {
            builder.UseNpgsql(options.Hrms, npgsql =>
            {
                npgsql.CommandTimeout(options.CommandTimeoutSeconds);
                npgsql.EnableRetryOnFailure(options.RetryCount);
                npgsql.MigrationsHistoryTable("__ef_migrations_history", "public");
            });

            // Tablo, kolon ve kisit adlari snake_case'e donusturulur (ADR-0004 §1).
            // Ad eslemesi elle yazilmaz; C# tarafinda PascalCase kullanilir.
            builder.UseSnakeCaseNamingConvention();

            // SIRA ONEMLIDIR: denetim alanlari once doldurulur ve yumusak silme
            // donusumu once yapilir; denetim izi bu son durumu kaydeder.
            builder.AddInterceptors(
                provider.GetRequiredService<AuditFieldsInterceptor>(),
                provider.GetRequiredService<AuditTrailInterceptor>(),
                provider.GetRequiredService<SessionEndAuditInterceptor>());

            if (options.DetailedLoggingEnabled)
            {
                // EnsureProductionSafety bu noktaya yalnizca gelistirme ortaminda izin verir.
                builder.EnableDetailedErrors();
                builder.EnableSensitiveDataLogging();
            }
        }

        services.AddDbContext<HrmsDbContext>(Configure);

        // Erisim kaydi, cagiranin baglamindan AYRI bir baglamla yazilir (ADR-0009 §3).
        // Kapsam (scoped) omurlu fabrika secilmistir: ara katmanlar kapsam omurlu
        // servislerdir ve tekil (singleton) bir fabrika onlari cozemezdi.
        //
        // Fabrikaya yapilandirma eylemi VERILMEZ: EF Core, ayni baglam icin kaydedilen tum
        // yapilandirma eylemlerini birlestirir. Eylem burada da verildiginde ara katmanlar iki
        // kez eklenir ve her degisiklik denetim izine IKI SATIR olarak yazilirdi (#93).
        services.AddDbContextFactory<HrmsDbContext>((Action<DbContextOptionsBuilder>?)null, ServiceLifetime.Scoped);
    }
}
