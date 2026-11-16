using Dsg.Hrms.Domain.Organization;
using Dsg.Hrms.Domain.Personnel;

namespace Dsg.Hrms.Application.Personnel.Sync;

/// <summary>
/// Senkronizasyonun T1 adimi (SYG-PERS-003, 013): kisinin genel bilgileri, adresi, sube ve
/// birim tanimlari. Saf mantiktir; veritabanina dokunmaz.
/// </summary>
/// <remarks>
/// <para>
/// Kisi ve istihdam adimi (<see cref="PersonnelSynchronizer"/>) once kaydedilir; bu adim
/// basarisiz olursa ilk adimin degisiklikleri kalir (AN-07). Boylece hesabin istihdam bitince
/// kapanmasi (SYG-KMLK-078) bu adimdan etkilenmez.
/// </para>
/// <para>
/// <b>Kan grubu</b> (SYG-PERS-005, ADR-0020): bu adim yalnizca duz kodu karsilastirir ve
/// degisenleri <see cref="DetailsOutcome.BloodGroups"/> ile bildirir; sifreleme ve cozme depo
/// katmanindadir. LOGO'da 1–8 disindaki kod (0 "Belirtilmemis") saklanmaz. Ozel nitelikli
/// senkronizasyon kapaliyken LOGO kodu gelmez ve mevcut deger temizlenir.
/// </para>
/// <para>
/// Bir kisinin birden fazla karti olabilir. Genel bilgiler ve adres kisinin <b>esas
/// istihdaminin</b> kartindan alinir (<see cref="Employment.Primary"/>): liste kartinda
/// gorunen sicille ayni kural (<c>KR-126</c>, <c>KR-130</c>).
/// </para>
/// </remarks>
public static class PersonnelDetailsSynchronizer
{
    /// <summary>T1 verisini uygular.</summary>
    public static DetailsOutcome Synchronize(LogoPersonnelDetails details, PersonnelDetailsSnapshot snapshot)
    {
        ArgumentNullException.ThrowIfNull(details);
        ArgumentNullException.ThrowIfNull(snapshot);

        var companies = snapshot.Companies.ToDictionary(c => c.LogoFirmNumber);
        var newBranches = new List<Branch>();
        var newDepartments = new List<Department>();
        var unitsChanged = 0;

        var branches = snapshot.Branches.ToDictionary(b => (b.CompanyId, b.LogoNumber));
        foreach (var record in details.Branches)
        {
            if (!companies.TryGetValue(record.FirmNumber, out var company))
            {
                continue;
            }

            if (branches.TryGetValue((company.Id, record.Number), out var branch))
            {
                unitsChanged += branch.Apply(record.Name, record.City) ? 1 : 0;
            }
            else
            {
                branch = Branch.FromLogo(company.Id, record.Number, record.Name, record.City);
                branches.Add((company.Id, record.Number), branch);
                newBranches.Add(branch);
            }
        }

        var departments = snapshot.Departments.ToDictionary(d => (d.CompanyId, d.LogoNumber));
        foreach (var record in details.Departments)
        {
            if (!companies.TryGetValue(record.FirmNumber, out var company))
            {
                continue;
            }

            if (departments.TryGetValue((company.Id, record.Number), out var department))
            {
                unitsChanged += department.Rename(record.Name) ? 1 : 0;
            }
            else
            {
                department = Department.FromLogo(company.Id, record.Number, record.Name);
                departments.Add((company.Id, record.Number), department);
                newDepartments.Add(department);
            }
        }

        var profiles = details.Profiles.GroupBy(p => p.LogoRef).ToDictionary(g => g.Key, g => g.First());
        var employmentsByPerson = snapshot.Employments.ToLookup(e => e.PersonId);
        var sensitiveByPerson = snapshot.Sensitive.ToDictionary(s => s.PersonId);
        var newSensitive = new List<PersonSensitive>();
        var bloodGroups = new List<BloodGroupChange>();
        var personsUpdated = 0;

        foreach (var person in snapshot.Persons)
        {
            var primary = Employment.Primary(employmentsByPerson[person.Id], snapshot.Ranks);
            if (primary is null || !profiles.TryGetValue(primary.LogoRef, out var profile))
            {
                continue;
            }

            var changed = person.ApplyProfile(ToProfile(profile));

            var bloodGroup = profile.BloodGroup is >= BloodGroupChange.MinCode and <= BloodGroupChange.MaxCode ? profile.BloodGroup : null;
            short? current = snapshot.BloodGroups.TryGetValue(person.Id, out var stored) ? stored : null;
            var bloodGroupChanged = current != bloodGroup;

            if (sensitiveByPerson.TryGetValue(person.Id, out var sensitive))
            {
                changed |= sensitive.ApplyAddress(profile.Address);
            }
            else if (!string.IsNullOrWhiteSpace(profile.Address) || bloodGroup is not null)
            {
                sensitive = PersonSensitive.For(person.Id);
                sensitive.ApplyAddress(profile.Address);
                newSensitive.Add(sensitive);
                changed = true;
            }

            if (bloodGroupChanged && sensitive is not null)
            {
                bloodGroups.Add(new BloodGroupChange(sensitive, person.PublicId, bloodGroup));
                changed = true;
            }

            personsUpdated += changed ? 1 : 0;
        }

        return new DetailsOutcome(newSensitive, newBranches, newDepartments, personsUpdated, unitsChanged + newBranches.Count + newDepartments.Count)
        {
            BloodGroups = bloodGroups,
        };
    }

    /// <summary>
    /// Tarih aralikli nitelikleri uygular (SYG-PERS-018, 021). Sube ve birim kimlikleri gerektigi
    /// icin tanimlar kaydedildikten sonra cagrilir.
    /// </summary>
    /// <returns>Eklenecek yeni kayitlar ve degisen istihdam sayisi.</returns>
    public static (IReadOnlyList<EmploymentAssignment> Added, int EmploymentsChanged) SynchronizeAssignments(
        LogoPersonnelDetails details,
        PersonnelDetailsSnapshot snapshot,
        DateOnly today)
    {
        ArgumentNullException.ThrowIfNull(details);
        ArgumentNullException.ThrowIfNull(snapshot);

        var records = details.Assignments.GroupBy(a => a.LogoRef).ToDictionary(g => g.Key, g => g.First());
        var history = details.History.ToLookup(h => h.LogoRef);
        var companies = snapshot.Companies.ToDictionary(c => c.LogoFirmNumber, c => c.Id);
        var branches = snapshot.Branches.ToDictionary(b => (b.CompanyId, b.LogoNumber), b => b.Id);
        var departments = snapshot.Departments.ToDictionary(d => (d.CompanyId, d.LogoNumber), d => d.Id);
        var existing = snapshot.Assignments.ToLookup(a => a.EmploymentId);
        var duties = snapshot.Duties.ToLookup(d => d.EmploymentId);
        var added = new List<EmploymentAssignment>();
        var changed = 0;

        foreach (var employment in snapshot.Employments)
        {
            // Istihdam bitince HRMS'te girilen acik gorev de cikisin ertesi gunu kapanir (SYG-PERS-021).
            changed += DutyTimeline.CloseOnTermination(employment, [.. duties[employment.Id]]) ? 1 : 0;

            if (!records.TryGetValue(employment.LogoRef, out var record))
            {
                continue;
            }

            // Firma istihdamin bugunku firmasidir (kisi ve istihdam adimi yazdi); sube ve birim
            // LOGO'da firmaya bagli numaralardir (ADR-0021 §3).
            var company = employment.CompanyId;
            var values = new AssignmentValues(
                company,
                record.BranchNumber is { } b && branches.TryGetValue((company, b), out var branchId) ? branchId : null,
                record.DepartmentNumber is { } d && departments.TryGetValue((company, d), out var departmentId) ? departmentId : null,
                record.TitleCode,
                record.StatusCode,
                record.OccupationCode,
                record.OccupationName);

            var rows = existing[employment.Id].ToList();
            var (newRecord, didChange) = AssignmentTimeline.Apply(
                employment, [.. rows.Where(a => a.Source == AssignmentSource.Synchronization)], values, today);
            if (newRecord is not null)
            {
                added.Add(newRecord);
                rows.Add(newRecord);
            }

            // HRMS'in ilk kaydindan oncesi LOGO gecmisinden bir kez doldurulur (#425, KR-147).
            var backfill = AssignmentHistory.Backfill(employment, rows, HistoryEntries(history[employment.LogoRef], companies, branches, departments));
            added.AddRange(backfill);

            changed += didChange || backfill.Count > 0 ? 1 : 0;
        }

        return (added, changed);
    }

    /// <summary>
    /// LOGO gecmisini HRMS kimliklerine cevirir. Firmasi HRMS'te olmayan satir (0: LOGO'nun cikis
    /// sonrasi satiri) atlanir; tanimsiz sube veya birim bos kalir.
    /// </summary>
    private static List<AssignmentHistoryEntry> HistoryEntries(
        IEnumerable<LogoAssignmentHistoryRecord> records,
        Dictionary<short, long> companies,
        Dictionary<(long, short), long> branches,
        Dictionary<(long, short), long> departments)
    {
        var entries = new List<AssignmentHistoryEntry>();
        foreach (var record in records)
        {
            if (!companies.TryGetValue(record.FirmNumber, out var company))
            {
                continue;
            }

            entries.Add(new AssignmentHistoryEntry(
                record.From,
                record.LastDay,
                new AssignmentValues(
                    company,
                    record.BranchNumber is { } b && branches.TryGetValue((company, b), out var branchId) ? branchId : null,
                    record.DepartmentNumber is { } d && departments.TryGetValue((company, d), out var departmentId) ? departmentId : null,
                    record.TitleCode,
                    StatusCode: null,
                    OccupationCode: null,
                    OccupationName: null)));
        }

        return entries;
    }

    /// <summary>LOGO kodlarini alan modeline cevirir.</summary>
    /// <remarks>
    /// Cinsiyet: 1 erkek, 2 kadin, diger tanimsiz. Medeni hal: 1 evli, diger her deger bekar;
    /// aile satiri yoksa tanimsiz (PG-PERS-19, toplantı kaydı §6.1).
    /// </remarks>
    public static PersonProfile ToProfile(LogoProfileRecord record)
    {
        ArgumentNullException.ThrowIfNull(record);

        Gender? gender = record.Sex switch
        {
            1 => Gender.Male,
            2 => Gender.Female,
            _ => null,
        };
        MaritalStatus? maritalStatus = record.MaritalStatus switch
        {
            null => null,
            1 => MaritalStatus.Married,
            _ => MaritalStatus.NotMarried,
        };

        return new PersonProfile(gender, record.PreviousSurname, maritalStatus, record.EducationName);
    }
}

/// <summary>T1 adiminin yukledigi mevcut durum.</summary>
/// <param name="Companies">Firmalar.</param>
/// <param name="Persons">Kisiler (izlenen).</param>
/// <param name="Employments">Istihdamlar.</param>
/// <param name="Sensitive">Korumali alan satirlari (izlenen).</param>
/// <param name="Branches">Subeler (izlenen).</param>
/// <param name="Departments">Birimler (izlenen).</param>
public sealed record PersonnelDetailsSnapshot(
    IReadOnlyList<Company> Companies,
    IReadOnlyList<Person> Persons,
    IReadOnlyList<Employment> Employments,
    IReadOnlyList<PersonSensitive> Sensitive,
    IReadOnlyList<Branch> Branches,
    IReadOnlyList<Department> Departments)
{
    /// <summary>Tarih aralikli kayitlar (izlenen).</summary>
    public IReadOnlyList<EmploymentAssignment> Assignments { get; init; } = [];

    /// <summary>Silinmemis gorev kayitlari (izlenen).</summary>
    public IReadOnlyList<EmploymentDuty> Duties { get; init; } = [];

    /// <summary>
    /// Kisilerin mevcut kan grubu kodlari, depo katmaninda cozulmus (ADR-0020). Kayitli olmayan
    /// veya cozulemeyen deger listede yoktur.
    /// </summary>
    public IReadOnlyDictionary<long, short> BloodGroups { get; init; } = new Dictionary<long, short>();

    /// <summary>Elle sicil sirasi, istihdamin ic kimligine gore (#424, <c>KR-146</c>); esas kartin secimi icin.</summary>
    public IReadOnlyDictionary<long, int> Ranks { get; init; } = new Dictionary<long, int>();
}

/// <summary>T1 adiminin sonucu.</summary>
/// <param name="NewSensitive">Eklenecek korumali alan satirlari.</param>
/// <param name="NewBranches">Eklenecek subeler.</param>
/// <param name="NewDepartments">Eklenecek birimler.</param>
/// <param name="PersonsUpdated">Genel bilgisi veya adresi degisen kisi sayisi.</param>
/// <param name="UnitsChanged">Eklenen veya degisen sube ve birim sayisi.</param>
public sealed record DetailsOutcome(
    IReadOnlyList<PersonSensitive> NewSensitive,
    IReadOnlyList<Branch> NewBranches,
    IReadOnlyList<Department> NewDepartments,
    int PersonsUpdated,
    int UnitsChanged)
{
    /// <summary>Kan grubu degisen kisiler; depo yeni degeri sifreleyerek yazar.</summary>
    public IReadOnlyList<BloodGroupChange> BloodGroups { get; init; } = [];
}

/// <summary>Bir kisinin kan grubunun yeni degeri (SYG-PERS-005, ADR-0020).</summary>
/// <param name="Row">Kisinin korumali alan satiri (izlenen veya yeni).</param>
/// <param name="PersonPublicId">Kisinin dis kimligi; sifrelemeye baglanir (AAD).</param>
/// <param name="Code">Yeni LOGO kodu (1–8); temizlenecekse <c>null</c>.</param>
public sealed record BloodGroupChange(PersonSensitive Row, Guid PersonPublicId, short? Code)
{
    /// <summary>Gecerli en kucuk LOGO kodu (0 Rh+).</summary>
    public const short MinCode = 1;

    /// <summary>Gecerli en buyuk LOGO kodu (AB Rh-).</summary>
    public const short MaxCode = 8;
}
