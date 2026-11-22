using System.Reflection;

namespace Dsg.Hrms.Architecture.Tests;

/// <summary>
/// Tanimlayicilar Ingilizce (CONTRIBUTING §3.2, <c>KR-058</c>; kural envanteri K-12, #465).
/// </summary>
/// <remarks>
/// <para>
/// Otomatik denetlenebilen kismi ASCII disi karakterdir: tip, uye, parametre ve enum degeri
/// adlarinin hepsi ASCII olmalidir. Yorum ve metin sabitleri derlenmis kodda ad olarak gorunmez;
/// Turkce yazilabilir. Yerel degisken adlari derlenmis kodda yoktur, bu test onlari goremez.
/// </para>
/// <para>
/// Turkce sozcuklu ASCII ad (<c>PersonelListesi</c>) yakalanmaz; sozcuk dilini guvenilir ayirmak
/// mumkun degil, o kisim incelemede kalir. TypeScript, JavaScript ve kod dosyasi adlari on yuz
/// testindedir (<c>asciiIdentifiers.test.ts</c>).
/// </para>
/// </remarks>
public sealed class AsciiIdentifierTests
{
    private const BindingFlags All = BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly;

    private static readonly Assembly[] Assemblies =
    [
        typeof(Dsg.Hrms.Domain.AssemblyMarker).Assembly,
        typeof(Dsg.Hrms.Application.AssemblyMarker).Assembly,
        typeof(Dsg.Hrms.Infrastructure.AssemblyMarker).Assembly,
        typeof(Program).Assembly,
    ];

    [Fact]
    public void Detector_finds_non_ascii_names()
    {
        // Denetimin kendisi: Turkce karakterli adi yakalamali, ASCII adi gecirmeli.
        NonAscii(["PersonList", "Kişi", "şube", "Value"]).ShouldBe(["Kişi", "şube"]);
    }

    [Fact]
    public void Type_member_and_parameter_names_are_ascii()
    {
        var names = Assemblies
            .SelectMany(LoadableTypes)
            .Where(t => !IsCompilerGenerated(t))
            .SelectMany(Names)
            .ToList();

        // Kapsam bos kalirsa test hicbir seyi denetlemeden gecerdi.
        names.Count.ShouldBeGreaterThan(5_000, "Adlar okunamadi; test hicbir seyi denetlemeden gecerdi.");

        NonAscii(names).ShouldBeEmpty("Tanimlayicilar Ingilizce ve ASCII olmali (CONTRIBUTING §3.2, KR-058)");
    }

    private static IEnumerable<string> Names(Type type)
    {
        var owner = type.FullName ?? type.Name;
        yield return owner;

        foreach (var member in type.GetMembers(All).Where(m => !IsCompilerGenerated(m)))
        {
            yield return $"{owner}.{member.Name}";
            if (member is MethodBase method)
            {
                foreach (var parameter in method.GetParameters())
                {
                    yield return $"{owner}.{member.Name}({parameter.Name})";
                }
            }
        }
    }

    private static List<string> NonAscii(IEnumerable<string> names) =>
        [.. names.Where(name => name.Any(c => c > 127)).Distinct(StringComparer.Ordinal)];

    // Derleyicinin urettigi adlar ("<Main>$", "<>c__DisplayClass") bizim yazdigimiz ad degildir.
    private static bool IsCompilerGenerated(MemberInfo member) =>
        member.Name.Contains('<', StringComparison.Ordinal)
        || member.IsDefined(typeof(System.Runtime.CompilerServices.CompilerGeneratedAttribute), inherit: false);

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
}
