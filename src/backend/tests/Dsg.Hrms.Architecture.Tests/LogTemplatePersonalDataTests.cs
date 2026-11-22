using System.Reflection;
using System.Text.RegularExpressions;
using Dsg.Hrms.Application.Common.Security;
using Dsg.Hrms.Domain.Common;
using Microsoft.Extensions.Logging;

namespace Dsg.Hrms.Architecture.Tests;

/// <summary>
/// Gunluk sablonunda ham kisisel veri yer tutucusu (#464; CONTRIBUTING §3.3, kural envanteri K-15).
/// </summary>
/// <remarks>
/// <para>
/// <c>MaskingDestructuringPolicy</c> yalnizca nesne olarak yazilan degeri (<c>{@Nesne}</c>) maskeler.
/// Ham metin yer tutucusuna verilen deger diske oldugu gibi duser. Bu test hassas adli yer
/// tutucuyu yakalar: adi maskeleme listesindeyse (<see cref="MaskRules.SensitiveNames"/>; tam ad
/// veya bu adla biten ad, ornek <c>{UserEmail}</c>) ya da bir uyede <c>[PersonalData]</c>,
/// <c>[Secret]</c>, <c>[SpecialCategoryData]</c> ile isaretli bir adla aynıysa (ornek
/// <c>{Recipient}</c>) her cagri yerinde verilen arguman maskelenmis olmalidir: arguman metninde
/// <c>Mask</c> gecer (<c>Mask.Email(x)</c>, <c>message.MaskedRecipient</c>). Nesne bicimi
/// (<c>{@Person}</c>) yalnizca parametre tipi metin veya sayi degilse kabul edilir.
/// </para>
/// <para>
/// <b>Yontem:</b> Sablonlar yansimayla (<c>[LoggerMessage]</c>), cagri yerleri kaynak taramasiyla
/// okunur. Roslyn cozumleyicisi daha kesin olurdu ama ayri bir proje ve paket getirir; projedeki
/// gunluk cagrilarinin tamami kaynak ureteci kullanir ve cagri yeri ayni dosyadadir. Dogrudan
/// <c>logger.LogX("...")</c> cagrilari da kaynakta taranir.
/// </para>
/// <para>
/// <b>Sinir:</b> Ad listesi tam bir guvence degildir. <c>{Value}</c> gibi genel bir ada verilen
/// kisisel veri yakalanmaz; o durum kod incelemesinde kalir (K-15 "kismen").
/// </para>
/// </remarks>
public sealed partial class LogTemplatePersonalDataTests
{
    /// <summary>Sonek eslesmesinde dikkate alinan en kisa ad; "q" gibi adlar her seye uyardi.</summary>
    private const int MinSuffixLength = 4;

    private static readonly Assembly[] Assemblies =
    [
        typeof(Dsg.Hrms.Domain.AssemblyMarker).Assembly,
        typeof(Dsg.Hrms.Application.AssemblyMarker).Assembly,
        typeof(Dsg.Hrms.Infrastructure.AssemblyMarker).Assembly,
        typeof(Program).Assembly,
    ];

    private static readonly Lazy<HashSet<string>> AttributedNames = new(FindAttributedNames);

    [Fact]
    public void Detector_flags_raw_sensitive_placeholders_and_accepts_masked_ones()
    {
        // Denetimin kendisi: bozuk ornegi yakalamali, dogru ornegi gecirmeli.
        string[] attributed = ["Recipient"];
        var person = typeof(Uri);

        Generated("TCKN: {NationalId}", [("nationalId", typeof(string))], "Log(_logger, nationalId);", attributed).ShouldHaveSingleItem();
        Generated("TCKN: {NationalId}", [("nationalId", typeof(string))], "Log(_logger, Mask.NationalId(nationalId));", attributed).ShouldBeEmpty();
        Generated("Gonderildi: {UserEmail}", [("userEmail", typeof(string))], "Log(_logger, user.Email);", attributed).ShouldHaveSingleItem();
        Generated("-> {Recipient}", [("recipient", typeof(string))], "Log(_logger, message.Recipient);", attributed).ShouldHaveSingleItem();
        Generated("-> {Recipient}", [("recipient", typeof(string))], "Log(_logger, message.MaskedRecipient);", attributed).ShouldBeEmpty();
        Generated("Kisi {@Person}", [("person", person)], "Log(_logger, person);", attributed).ShouldBeEmpty();
        Generated("Kod {@VerificationCode}", [("verificationCode", typeof(string))], "Log(_logger, code);", attributed).ShouldHaveSingleItem();
        Generated("Sonuc {ResultCode}, {Emailed}, kisi {PersonId}", [("resultCode", typeof(string)), ("emailed", typeof(bool)), ("personId", typeof(long))], "Log(_logger, code, true, 5);", attributed).ShouldBeEmpty();

        // Cagri yeri bulunamazsa denetim sessizce gecmez.
        Generated("TCKN: {NationalId}", [("nationalId", typeof(string))], "Other(_logger, nationalId);", attributed).ShouldHaveSingleItem();

        // Ic ice parantez ve virgul arguman sirasini bozmamali.
        Generated("{Channel} -> {Email}", [("channel", typeof(string)), ("email", typeof(string))],
            "Log(_logger, Format(a, b), Mask.Email(x));", attributed).ShouldBeEmpty();

        Direct("logger.LogInformation(\"TCKN: {NationalId}\", person.NationalId);", attributed).ShouldHaveSingleItem();
        Direct("logger.LogInformation(\"TCKN: {NationalId}\", Mask.NationalId(nationalId));", attributed).ShouldBeEmpty();
        Direct("logger.LogWarning(exception, \"Kisi {@Person}\", person);", attributed).ShouldBeEmpty();
        Direct("logger.LogError(exception, \"{Count} kayit, {Phone}\", count, phone);", attributed).ShouldHaveSingleItem();
        Direct("Log.Fatal(exception, \"Uygulama baslatilamadi.\");", attributed).ShouldBeEmpty();
        Direct("logger.LogInformation($\"Gonderildi {user.Email}\");", attributed).ShouldHaveSingleItem();
    }

    [Fact]
    public void Generated_log_templates_do_not_take_raw_personal_data()
    {
        var sources = SourceFiles();
        var methods = Assemblies
            .SelectMany(LoadableTypes)
            .SelectMany(t => t.GetMethods(BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Static | BindingFlags.Instance | BindingFlags.DeclaredOnly))
            .Select(m => (Method: m, Attribute: m.GetCustomAttribute<LoggerMessageAttribute>()))
            .Where(x => x.Attribute?.Message is not null)
            .ToList();

        // Denetimin kendisi: sablonlari bulamiyorsa hicbir seyi denetlemiyordur.
        methods.Count.ShouldBeGreaterThan(50, "[LoggerMessage] yontemleri okunamadi; test hicbir seyi denetlemeden gecerdi.");
        AttributedNames.Value.ShouldContain("Recipient", "Isaretli uye adlari okunamadi.");

        var checkedPlaceholders = 0;
        var violations = new List<string>();
        foreach (var (method, attribute) in methods)
        {
            var typeName = (method.DeclaringType!.DeclaringType ?? method.DeclaringType).Name;
            var files = sources
                .Where(s => DeclaresMethod(s.Text, method.Name) && Regex.IsMatch(s.Text, $@"\b(class|record|struct)\s+{Regex.Escape(typeName)}\b"))
                .ToList();
            var parameters = method.GetParameters().Select(p => (p.Name!, p.ParameterType)).ToList();
            violations.AddRange(GeneratedViolations(
                $"{method.DeclaringType.FullName}.{method.Name}", attribute!.Message, parameters, method.Name, files, AttributedNames.Value, () => checkedPlaceholders++));
        }

        // {Recipient} bugun maskeli veriliyor; denetim en az bu cagrilara bakmis olmali.
        checkedPlaceholders.ShouldBeGreaterThan(0, "Hicbir hassas yer tutucu denetlenmedi; ad listesi bos olabilir.");
        violations.ShouldBeEmpty(
            "Gunluk sablonunda hassas adli yer tutucuya ham deger veriliyor (CONTRIBUTING §3.3, #464). " +
            "Degeri Mask.* ile maskeleyin ya da nesneyi {@Nesne} bicimiyle verin.");
    }

    [Fact]
    public void Direct_log_calls_do_not_take_raw_personal_data()
    {
        var violations = SourceFiles()
            .SelectMany(s => DirectViolations(s.File, s.Text, AttributedNames.Value))
            .ToList();

        violations.ShouldBeEmpty(
            "Dogrudan gunluk cagrisinda hassas adli yer tutucuya ham deger veriliyor (CONTRIBUTING §3.3, #464).");
    }

    // --- Kural ---

    private static List<string> Generated(string template, (string Name, Type Type)[] parameters, string callSite, string[] attributed)
    {
        var source = $"partial class Ornek {{ static partial void Log({string.Join(", ", parameters.Select(p => p.Type.Name + " " + p.Name))}); void M() {{ {callSite} }} }}";
        var all = new (string Name, Type Type)[] { ("logger", typeof(ILogger)) }.Concat(parameters).ToList();
        return GeneratedViolations("Ornek.Log", template, all, "Log", [("ornek.cs", source)], [.. attributed], () => { }).ToList();
    }

    private static List<string> Direct(string callSite, string[] attributed) =>
        DirectViolations("ornek.cs", $"class Ornek {{ void M() {{ {callSite} }} }}", [.. attributed]).ToList();

    private static IEnumerable<string> GeneratedViolations(
        string where,
        string template,
        IReadOnlyList<(string Name, Type Type)> parameters,
        string methodName,
        IReadOnlyList<(string File, string Text)> files,
        HashSet<string> attributed,
        Action onChecked)
    {
        foreach (var placeholder in Placeholders(template).Where(p => IsSensitive(p.Name, attributed)))
        {
            var index = -1;
            for (var i = 0; i < parameters.Count; i++)
            {
                if (string.Equals(parameters[i].Name, placeholder.Name, StringComparison.OrdinalIgnoreCase))
                {
                    index = i;
                }
            }

            if (index < 0)
            {
                yield return $"{where}: {{{placeholder.Name}}} parametresi bulunamadi";
                continue;
            }

            if (placeholder.Destructured && !IsScalar(parameters[index].Type))
            {
                continue;
            }

            onChecked();
            var calls = files.SelectMany(f => CallSites(f.Text, methodName).Select(args => (f.File, Args: args))).ToList();
            if (calls.Count == 0)
            {
                yield return $"{where}: {{{placeholder.Name}}} icin cagri yeri bulunamadi; maskeleme denetlenemedi";
                continue;
            }

            foreach (var (file, args) in calls.Where(c => c.Args.Count <= index || !IsMasked(c.Args[index])))
            {
                var argument = args.Count > index ? args[index] : "<eksik>";
                yield return $"{file}: {methodName}(...) {{{placeholder.Name}}} <- {argument}";
            }
        }
    }

    private static IEnumerable<string> DirectViolations(string file, string text, HashSet<string> attributed)
    {
        foreach (Match match in DirectCall().Matches(text))
        {
            var args = Arguments(text, match.Index + match.Length - 1);
            var templateIndex = args.FindIndex(a => a.StartsWith('"') || a.StartsWith("@\"", StringComparison.Ordinal) || a.StartsWith('$') || a.StartsWith("@$", StringComparison.Ordinal));
            if (templateIndex < 0)
            {
                continue;
            }

            var line = text[..match.Index].Count(c => c == '\n') + 1;
            var template = args[templateIndex];
            if (template.StartsWith('$') || template.StartsWith("@$", StringComparison.Ordinal))
            {
                // Ara degerli metin: delikler degerin kendisidir.
                foreach (Match hole in InterpolationHole().Matches(template))
                {
                    var expression = hole.Groups["expr"].Value;
                    var tail = expression.Split('.', '(', ')', ' ').LastOrDefault(s => s.Length > 0) ?? expression;
                    if (IsSensitive(tail, attributed) && !IsMasked(expression))
                    {
                        yield return $"{file}:{line}: ara degerli sablonda {{{expression}}}";
                    }
                }

                continue;
            }

            var placeholders = Placeholders(template).ToList();
            for (var i = 0; i < placeholders.Count; i++)
            {
                var placeholder = placeholders[i];
                if (!IsSensitive(placeholder.Name, attributed) || placeholder.Destructured)
                {
                    continue;
                }

                var argIndex = templateIndex + 1 + i;
                if (args.Count <= argIndex || !IsMasked(args[argIndex]))
                {
                    yield return $"{file}:{line}: {{{placeholder.Name}}} <- {(args.Count > argIndex ? args[argIndex] : "<eksik>")}";
                }
            }
        }
    }

    private static bool IsSensitive(string name, HashSet<string> attributed) =>
        attributed.Contains(name)
        || MaskRules.SensitiveNames.Any(key => string.Equals(name, key, StringComparison.OrdinalIgnoreCase)
            || (key.Length >= MinSuffixLength && name.EndsWith(key, StringComparison.OrdinalIgnoreCase)));

    private static bool IsMasked(string argument) => argument.Contains("Mask", StringComparison.Ordinal);

    private static bool IsScalar(Type type)
    {
        var t = Nullable.GetUnderlyingType(type) ?? type;
        return t.IsPrimitive || t.IsEnum || t == typeof(string) || t == typeof(decimal) || t == typeof(Guid)
            || t == typeof(DateTime) || t == typeof(DateTimeOffset) || t == typeof(DateOnly) || t == typeof(TimeOnly) || t == typeof(TimeSpan);
    }

    /// <summary>Yer tutucular, sablondaki ilk gorulme sirasiyla (konumsal eslesme bu siraya gore yapilir).</summary>
    private static IEnumerable<(string Name, bool Destructured)> Placeholders(string template) =>
        PlaceholderPattern().Matches(template)
            .Select(m => (Name: m.Groups["name"].Value, Destructured: m.Groups["op"].Value == "@"))
            .DistinctBy(p => p.Name, StringComparer.OrdinalIgnoreCase);

    // --- Kaynak okuma ---

    private static bool DeclaresMethod(string text, string methodName) =>
        Regex.IsMatch(text, $@"\bvoid\s+{Regex.Escape(methodName)}\s*\(");

    /// <summary>Yontemin cagri yerlerindeki argumanlar (bildirimi saymaz).</summary>
    private static IEnumerable<List<string>> CallSites(string text, string methodName)
    {
        foreach (Match match in Regex.Matches(text, $@"(?<!\bvoid\s+)(?<![\w.])\b{Regex.Escape(methodName)}\s*\("))
        {
            yield return Arguments(text, match.Index + match.Length - 1);
        }
    }

    /// <summary>
    /// <paramref name="open"/> konumundaki parantezin argumanlari. Ic ice parantez, koseli ve
    /// suslu parantez ile metin ve karakter sabitlerindeki virgul bolmez.
    /// </summary>
    private static List<string> Arguments(string text, int open)
    {
        var args = new List<string>();
        var depth = 0;
        var start = open + 1;
        for (var i = open; i < text.Length; i++)
        {
            var c = text[i];
            if (c == '"')
            {
                i = SkipString(text, i);
                continue;
            }

            if (c == '\'')
            {
                i = SkipChar(text, i);
                continue;
            }

            if (c is '(' or '[' or '{')
            {
                depth++;
            }
            else if (c is ')' or ']' or '}')
            {
                depth--;
                if (depth == 0)
                {
                    AddArgument(args, text[start..i]);
                    return args;
                }
            }
            else if (c == ',' && depth == 1)
            {
                AddArgument(args, text[start..i]);
                start = i + 1;
            }
        }

        return args;
    }

    private static void AddArgument(List<string> args, string argument)
    {
        var trimmed = argument.Trim();
        if (trimmed.Length > 0)
        {
            args.Add(trimmed);
        }
    }

    private static int SkipString(string text, int quote)
    {
        if (string.CompareOrdinal(text, quote, "\"\"\"", 0, 3) == 0)
        {
            var end = text.IndexOf("\"\"\"", quote + 3, StringComparison.Ordinal);
            return end < 0 ? text.Length : end + 2;
        }

        var verbatim = quote > 0 && (text[quote - 1] == '@' || (quote > 1 && text[quote - 2] == '@'));
        for (var i = quote + 1; i < text.Length; i++)
        {
            if (!verbatim && text[i] == '\\')
            {
                i++;
            }
            else if (text[i] == '"')
            {
                if (verbatim && i + 1 < text.Length && text[i + 1] == '"')
                {
                    i++;
                    continue;
                }

                return i;
            }
        }

        return text.Length;
    }

    private static int SkipChar(string text, int quote)
    {
        for (var i = quote + 1; i < text.Length; i++)
        {
            if (text[i] == '\\')
            {
                i++;
            }
            else if (text[i] == '\'')
            {
                return i;
            }
        }

        return text.Length;
    }

    private static List<(string File, string Text)> SourceFiles()
    {
        var backend = Path.Combine(FindRepositoryRoot(), "src", "backend");
        var files = Directory.GetDirectories(backend, "Dsg.Hrms.*")
            .SelectMany(d => Directory.GetFiles(d, "*.cs", SearchOption.AllDirectories))
            .Where(path => !path.Split(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)
                .Any(part => part is "bin" or "obj" or "Migrations"))
            .Select(path => (Path.GetRelativePath(backend, path), File.ReadAllText(path)))
            .ToList();
        files.Count.ShouldBeGreaterThan(100, "Kaynak dosyalari okunamadi; test hicbir seyi denetlemeden gecerdi.");
        return files;
    }

    private static HashSet<string> FindAttributedNames()
    {
        Type[] markers = [typeof(PersonalDataAttribute), typeof(SecretAttribute), typeof(SpecialCategoryDataAttribute)];
        return Assemblies
            .SelectMany(LoadableTypes)
            .SelectMany(t => t.GetMembers(BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly))
            .Where(m => m is PropertyInfo or FieldInfo && markers.Any(a => m.IsDefined(a, inherit: false)))
            .Select(m => m.Name)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);
    }

    private static IEnumerable<Type> LoadableTypes(Assembly assembly)
    {
        try
        {
            return assembly.GetTypes();
        }
        catch (ReflectionTypeLoadException exception)
        {
            return exception.Types.OfType<Type>();
        }
    }

    private static string FindRepositoryRoot()
    {
        var directory = new DirectoryInfo(AppContext.BaseDirectory);
        while (directory is not null && !File.Exists(Path.Combine(directory.FullName, "src", "backend", "Dsg.Hrms.slnx")))
        {
            directory = directory.Parent;
        }

        return directory?.FullName ?? throw new InvalidOperationException("Depo koku bulunamadi (src/backend/Dsg.Hrms.slnx).");
    }

    // {{ kacisi yer tutucu degildir; {@Ad}, {$Ad}, {Ad:bicim}, {Ad,hiza} desteklenir.
    [GeneratedRegex(@"(?<!\{)\{(?<op>[@$]?)(?<name>[A-Za-z_][A-Za-z0-9_]*)(?:[,:][^}]*)?\}")]
    private static partial Regex PlaceholderPattern();

    // Microsoft.Extensions.Logging (logger.LogX) ve Serilog (Log.X, logger.X) dogrudan cagrilari.
    [GeneratedRegex(@"\.(?:Log(?:Trace|Debug|Information|Warning|Error|Critical)|Verbose|Debug|Information|Warning|Error|Fatal)\s*\(")]
    private static partial Regex DirectCall();

    [GeneratedRegex(@"(?<!\{)\{(?<expr>[^{}:,]+)(?:[,:][^}]*)?\}")]
    private static partial Regex InterpolationHole();
}
