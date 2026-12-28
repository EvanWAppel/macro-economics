/** JSON with `-0` kept distinct, for exact comparisons. */
export function encode(value: unknown): string {
  return JSON.stringify(value, (_k, v) => (typeof v === "number" && Object.is(v, -0) ? "-0" : v));
}

/**
 * JSON with numbers rounded to 9 significant digits, for committed golden files. V8's `**`
 * can differ by an ulp between arm64 and x64, so exact files can't pass on both (D-009). The
 * lockstep tests stay exact.
 */
export function quantize(value: unknown): string {
  return JSON.stringify(
    value,
    (_k, v) => {
      if (typeof v !== "number") return v;
      if (Object.is(v, -0)) return "-0";
      return Number.isFinite(v) ? Number(v.toPrecision(9)) : `#${v}`;
    },
    1,
  );
}
