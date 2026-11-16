using Dsg.Hrms.Api.Identity;
using Dsg.Hrms.Application.Identity.Authorization;
using Dsg.Hrms.Application.Personnel.Ranking;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;

namespace Dsg.Hrms.Api.Personnel;

/// <summary>
/// Cok sicilli kiside aktif sicil sirasi (degisiklik talebi #424, <c>KR-146</c>; SYG-PERS-080).
/// Yalnizca <c>personnel.person.update</c> (IK ve Sistem Yoneticisi); degisiklik denetim izine
/// yazilir.
/// </summary>
/// <remarks>
/// Kapsam disi veya olmayan kisi kart ile ayni <c>404</c>'u alir (SYG-PERS-051). Aktif sicillerin
/// tamamini icermeyen sira veya tek aktif sicilli kisi <c>422</c> doner.
/// </remarks>
[ApiController]
[Route("api/v1/personnel/persons/{personId:guid}/employment-order")]
[Produces("application/json")]
public sealed class EmploymentOrderController : ControllerBase
{
    private readonly EmploymentOrderService _order;

    /// <summary>Yeni ornek olusturur.</summary>
    public EmploymentOrderController(EmploymentOrderService order)
    {
        _order = order;
    }

    /// <summary>Aktif sicilleri verilen siraya koyar; ilk sicil esas sicil olur (SYG-PERS-080).</summary>
    /// <response code="204">Sira kaydedildi.</response>
    /// <response code="400">Sira bos.</response>
    /// <response code="403">Yetki yok (<c>personnel.person.update</c>).</response>
    /// <response code="404">Kisi yok ya da kapsam disi.</response>
    /// <response code="422">Sira kisinin aktif sicillerinin tamamini birer kez icermiyor ya da kisinin birden fazla aktif sicili yok.</response>
    [HttpPut]
    [HasPermission(Permissions.PersonUpdate)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> ArrangeAsync(Guid personId, EmploymentOrderRequest request, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);

        await _order.ArrangeAsync(personId, request.RegistryCodes, cancellationToken);
        return NoContent();
    }

    /// <summary>Elle sirayi kaldirir; varsayilan kural gecerli olur (SYG-PERS-080, <c>KR-130</c>).</summary>
    /// <response code="204">Varsayilan siraya donuldu (sira zaten varsayilansa da).</response>
    /// <response code="403">Yetki yok (<c>personnel.person.update</c>).</response>
    /// <response code="404">Kisi yok ya da kapsam disi.</response>
    [HttpDelete]
    [HasPermission(Permissions.PersonUpdate)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ResetAsync(Guid personId, CancellationToken cancellationToken)
    {
        await _order.ResetAsync(personId, cancellationToken);
        return NoContent();
    }
}

/// <summary>Sicil sirasi istegi.</summary>
/// <param name="RegistryCodes">Kisinin aktif sicillerinin tamami, esas sicil once.</param>
public sealed record EmploymentOrderRequest(IReadOnlyList<string> RegistryCodes);

/// <summary>Sicil sirasi isteginin dogrulamasi.</summary>
public sealed class EmploymentOrderRequestValidator : AbstractValidator<EmploymentOrderRequest>
{
    /// <summary>Yeni ornek olusturur.</summary>
    public EmploymentOrderRequestValidator()
    {
        RuleFor(r => r.RegistryCodes).NotEmpty().WithMessage("Sicil sırasını verin.");
        RuleForEach(r => r.RegistryCodes).NotEmpty().MaximumLength(32).WithMessage("Sicil numarası geçersiz.");
    }
}
