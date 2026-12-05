import { areaInDecimals, type AreaUnit, type PesticideAmountUnit, type VerifiedDosePerArea } from './cropDisease';

export type PesticideDoseSource = 'verified-label' | 'user-provided';
export type AreaDose = VerifiedDosePerArea;

export type PesticideCalculation =
  | { ok: true; amount: number }
  | { ok: false; error: 'invalid-land' | 'invalid-dose' | 'invalid-result' };

export function calculatePesticideAmount(input: {
  landArea: number;
  landUnit: AreaUnit;
  dose: AreaDose;
}): PesticideCalculation {
  if (!Number.isFinite(input.landArea) || input.landArea <= 0) {
    return { ok: false, error: 'invalid-land' };
  }
  if (!Number.isFinite(input.dose.value) || input.dose.value <= 0) {
    return { ok: false, error: 'invalid-dose' };
  }

  const landInDecimals = areaInDecimals(input.landArea, input.landUnit);
  const doseBasisInDecimals = areaInDecimals(1, input.dose.basis);
  const amount = landInDecimals * (input.dose.value / doseBasisInDecimals);
  if (!Number.isFinite(amount) || amount <= 0 || amount > Number.MAX_SAFE_INTEGER) {
    return { ok: false, error: 'invalid-result' };
  }
  return { ok: true, amount };
}

export function calculatePurchasePackage(
  variants: readonly { id: string; price: number }[],
  amount: number,
  unit: PesticideAmountUnit,
): { variantId: string; packageQuantity: number; totalPrice: number } | null {
  const requiredInBaseUnits = toBaseUnits(amount, unit);
  if (!Number.isFinite(requiredInBaseUnits) || requiredInBaseUnits <= 0) return null;

  const candidates = variants.flatMap((variant) => {
    const match = /^(\d+(?:\.\d+)?)\s*(ml|l|g|kg)$/i.exec(variant.id.trim());
    if (!match) return [];

    const packageUnit = match[2].toLowerCase();
    if (packageUnit !== 'ml' && packageUnit !== 'l' && packageUnit !== 'g' && packageUnit !== 'kg') return [];
    const packageSize = Number(match[1]);
    const packageInBaseUnits = toBaseUnits(packageSize, packageUnit);
    if (!Number.isFinite(packageInBaseUnits) || packageInBaseUnits <= 0) return [];

    const sameDimension = (unit === 'ml' || unit === 'l') === (packageUnit === 'ml' || packageUnit === 'l');
    if (!sameDimension) return [];

    const quantity = Math.ceil(requiredInBaseUnits / packageInBaseUnits);
    const totalPrice = variant.price * quantity;
    if (!Number.isSafeInteger(quantity) || quantity <= 0 || !Number.isFinite(totalPrice)) return [];

    return [{
      variantId: variant.id,
      packageQuantity: quantity,
      totalPrice,
      excess: quantity * packageInBaseUnits - requiredInBaseUnits,
    }];
  });

  candidates.sort((a, b) => a.totalPrice - b.totalPrice || a.excess - b.excess || a.packageQuantity - b.packageQuantity);
  const best = candidates[0];
  return best ? { variantId: best.variantId, packageQuantity: best.packageQuantity, totalPrice: best.totalPrice } : null;
}

function toBaseUnits(value: number, unit: PesticideAmountUnit): number {
  return unit === 'l' || unit === 'kg' ? value * 1000 : value;
}
