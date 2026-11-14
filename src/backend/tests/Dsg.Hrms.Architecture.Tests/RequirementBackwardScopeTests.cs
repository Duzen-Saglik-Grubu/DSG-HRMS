using System.Reflection;
using System.Text.RegularExpressions;
using Dsg.Hrms.Application.Identity.Authorization;

namespace Dsg.Hrms.Architecture.Tests;

/// <summary>
/// Geri yon kapsam denetimi: izin ve uc nokta (#395; T1 denetimi TEC.7-11).
/// </summary>
/// <remarks>
/// <para>
/// Ileri yon (her SYG'nin bir testi var) CI'daki izlenebilirlik betigindedir. Bu sinif tersini
/// sinar: kodda olup onayli bir gereksinime dayanmayan izin veya uc nokta.
/// </para>
/// <para>
/// Neden: #211 geri yon denetimini yalnizca parametre ve LOGO alani icin kurdu
/// (<see cref="ParameterCatalogScopeTests"/>). T1'de 20 izin ve 75 uc nokta eylemi eklendi; hepsinin
/// bir gereksinime dayandigi elle sayilarak bulundu (14.11.2026), ama bunu koruyan bir test yoktu.
/// Onaysiz bir izin veya uc nokta fark edilmeden eklenebilirdi.
/// </para>
/// </remarks>
public sealed partial class RequirementBackwardScopeTests
{
    private static readonly string RepositoryRoot = FindRepositoryRoot();

    public static TheoryData<string> PermissionCodes()
    {
        var data = new TheoryData<string>();
        foreach (var code in typeof(Permissions).GetFields(BindingFlags.Public | BindingFlags.Static)
                     .Where(f => f is { IsLiteral: true, FieldType: var t } && t == typeof(string))
                     .Select(f => (string)f.GetRawConstantValue()!))
        {
            data.Add(code);
        }

        return data;
    }

    [Theory]
    [MemberData(nameof(PermissionCodes))]
    public void Every_permission_is_named_by_an_approved_system_requirement(string permission)
    {
        // Izin kodu bir SYG satirinda `...` icinde gecmelidir: izni hangi gereksinimin istedigi yazilidir.
        SystemRequirementRows().Any(row => row.Contains($"`{permission}`", StringComparison.Ordinal))
            .ShouldBeTrue($"{permission} hicbir onayli sistem gereksiniminde (SYG §4) anilmiyor. Izin ya onayli bir gereksinime dayanir ya da eklenmez (#395).");
    }

    [Fact]
    public void Detector_finds_endpoint_without_requirement()
    {
        // Denetimin kendisi: gereksinimsiz eylemi ve var olmayan kimligi yakalamali.
        var known = new HashSet<string>(StringComparer.Ordinal) { "SYG-PERS-001" };
        string[] withoutAny = ["public sealed class XController", "{", "    [HttpGet]", "    public void A() { }", "}"];
        string[] unknownId = ["/// <summary>SYG-PERS-999</summary>", "public sealed class XController", "{", "    [HttpGet]", "    public void A() { }", "}"];
        string[] classLevel = ["/// <summary>SYG-PERS-001</summary>", "public sealed class XController", "{", "    [HttpGet]", "    public void A() { }", "}"];
        string[] actionLevel = ["public sealed class XController", "{", "    /// SYG-PERS-001", "    [HttpPost]", "    public void A() { }", "}"];

        EndpointProblems("x.cs", withoutAny, known).ShouldHaveSingleItem();
        EndpointProblems("x.cs", unknownId, known).ShouldHaveSingleItem();
        EndpointProblems("x.cs", classLevel, known).ShouldBeEmpty();
        EndpointProblems("x.cs", actionLevel, known).ShouldBeEmpty();
    }

    [Fact]
    public void Every_endpoint_cites_an_existing_requirement()
    {
        var known = KnownRequirementIds();
        var apiRoot = Path.Combine(RepositoryRoot, "src", "backend", "Dsg.Hrms.Api");
        var controllers = Directory.GetFiles(apiRoot, "*Controller.cs", SearchOption.AllDirectories)
            .Where(p => !p.Split(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar).Any(s => s is "bin" or "obj"))
            .ToList();
        controllers.Count.ShouldBeGreaterThan(10, "Denetleyiciler okunamadi; test hicbir seyi denetlemeden gecerdi.");

        var actions = controllers.Sum(p => File.ReadAllLines(p).Count(l => HttpAttribute().IsMatch(l)));
        actions.ShouldBeGreaterThan(50, "Uc nokta eylemleri bulunamadi; ifade bozulmus olabilir.");

        var problems = controllers
            .SelectMany(p => EndpointProblems(Path.GetRelativePath(apiRoot, p), File.ReadAllLines(p), known))
            .ToList();
        problems.ShouldBeEmpty(
            "Her uc nokta eylemi, kendi yorumunda veya denetleyici sinifinin yorumunda var olan bir gereksinim " +
            "kimligi (SYG-... veya REQ-...) anar. Kimlik yoksa uc nokta onaysizdir; kimlik belgede yoksa yanlistir (#395).");
    }

    // Eylemin hemen ustundeki yorum ve oznitelik blogu; yoksa sinifin ustundeki blok.
    private static IEnumerable<string> EndpointProblems(string file, string[] lines, HashSet<string> known)
    {
        var classIndex = Array.FindIndex(lines, l => ControllerClass().IsMatch(l));
        var classIds = classIndex < 0 ? [] : RequirementIds(BlockAbove(lines, classIndex));

        for (var i = 0; i < lines.Length; i++)
        {
            if (!HttpAttribute().IsMatch(lines[i]))
            {
                continue;
            }

            var ids = RequirementIds(BlockAbove(lines, i + 1)).Concat(classIds).ToList();
            if (ids.Count == 0)
            {
                yield return $"{file}:{i + 1}: uc nokta hicbir gereksinim kimligi anmiyor";
                continue;
            }

            foreach (var id in ids.Where(id => !known.Contains(id)).Distinct())
            {
                yield return $"{file}:{i + 1}: {id} gereksinim belgelerinde yok";
            }
        }
    }

    private static List<string> BlockAbove(string[] lines, int index)
    {
        var block = new List<string>();
        for (var k = index - 1; k >= 0 && CommentOrAttribute().IsMatch(lines[k]); k--)
        {
            block.Add(lines[k]);
        }

        return block;
    }

    private static List<string> RequirementIds(IEnumerable<string> block) =>
        block.SelectMany(l => RequirementId().Matches(l).Select(m => m.Value)).ToList();

    // SYG belgelerindeki ve PG-KMLK'daki (T3 paydas gereksinimleri REQ-KMLK) satir kimlikleri.
    private static HashSet<string> KnownRequirementIds()
    {
        var docs = Path.Combine(RepositoryRoot, "docs", "33061");
        var files = Directory.GetFiles(Path.Combine(docs, "TEC.3-sistem-yazilim-gereksinimleri", "gereksinimler"), "SYG-*.md")
            .Concat(Directory.GetFiles(Path.Combine(docs, "TEC.2-paydas-ihtiyac-ve-gereksinimleri", "paydas-gereksinimleri"), "PG-*.md"));
        var ids = files.SelectMany(File.ReadAllLines)
            .Select(l => RowId().Match(l))
            .Where(m => m.Success)
            .Select(m => m.Groups["id"].Value)
            .ToHashSet(StringComparer.Ordinal);
        ids.Count.ShouldBeGreaterThan(100, "Gereksinim kimlikleri okunamadi; test hicbir seyi denetlemeden gecerdi.");
        return ids;
    }

    private static List<string> SystemRequirementRows()
    {
        var folder = Path.Combine(RepositoryRoot, "docs", "33061", "TEC.3-sistem-yazilim-gereksinimleri", "gereksinimler");
        var rows = Directory.GetFiles(folder, "SYG-*.md")
            .SelectMany(File.ReadAllLines)
            .Where(l => l.StartsWith("| **SYG-", StringComparison.Ordinal))
            .ToList();
        rows.Count.ShouldBeGreaterThan(100, "SYG satirlari okunamadi; test hicbir seyi denetlemeden gecerdi.");
        return rows;
    }

    [GeneratedRegex(@"^\s*\[Http(Get|Post|Put|Patch|Delete)\b")]
    private static partial Regex HttpAttribute();

    [GeneratedRegex(@"\bclass\s+\w+Controller\b")]
    private static partial Regex ControllerClass();

    [GeneratedRegex(@"^\s*(///|//|\[)")]
    private static partial Regex CommentOrAttribute();

    [GeneratedRegex(@"\b(SYG|REQ)-[A-Z]+-\d{3}\b")]
    private static partial Regex RequirementId();

    [GeneratedRegex(@"^\| \*\*(?<id>(SYG|REQ|PG)-[A-Z]+-\d{2,3})\*\* \|")]
    private static partial Regex RowId();

    private static string FindRepositoryRoot()
    {
        var directory = new DirectoryInfo(AppContext.BaseDirectory);
        while (directory is not null && !File.Exists(Path.Combine(directory.FullName, "src", "backend", "Dsg.Hrms.slnx")))
        {
            directory = directory.Parent;
        }

        return directory?.FullName ?? throw new InvalidOperationException("Depo koku bulunamadi (src/backend/Dsg.Hrms.slnx).");
    }
}
