import { z } from 'zod';

const measurement = z.discriminatedUnion('status', [
  z.strictObject({ status: z.literal('pending') }),
  z.strictObject({
    status: z.enum(['estimated', 'calibrated', 'confirmed']),
    valueMm: z.number().positive().lt(1700),
    uncertaintyMm: z.number().nonnegative(),
    source: z.string().trim().min(1),
  }),
]);

// Allow extra views, but never drop the required views or count mirrored duplicates.
function viewSet(required: readonly number[]) {
  return z
    .array(z.number().gte(0).lt(360))
    .refine((values) => new Set(values).size === values.length, 'duplicate yaw')
    .refine((values) => required.every((angle) => values.includes(angle)), 'missing required yaw');
}

const bodyAngles = Array.from({ length: 8 }, (_, index) => index * 45);
const faceAngles = [...bodyAngles, 15, 30, 60, 75, 285, 300, 330, 345];

export const calibrationSchema = z.strictObject({
  schemaVersion: z.literal(1),
  characterId: z.literal('character-001'),
  revision: z.int().positive(),
  coordinates: z.strictObject({
    unit: z.literal('m'),
    handedness: z.literal('right'),
    up: z.literal('+Y'),
    forward: z.literal('-Z'),
  }),
  height: z.strictObject({
    targetMm: z.literal(1700),
    maxDeviationMm: z.literal(2),
    protocol: z.literal('barefoot-standing'),
    source: z.literal('NFR-010'),
  }),
  measurements: z.record(
    z.enum([
      'shoulderWidth',
      'waistHeight',
      'hipHeight',
      'kneeHeight',
      'armLength',
      'legLength',
      'headDepth',
    ]),
    measurement,
  ),
  views: z.strictObject({ bodyYawDeg: viewSet(bodyAngles), faceYawDeg: viewSet(faceAngles) }),
});

export type Calibration = z.infer<typeof calibrationSchema>;

export function parseCalibration(text: string): Calibration {
  const input: unknown = JSON.parse(text);
  const result = calibrationSchema.safeParse(input);
  if (!result.success) throw new Error(z.prettifyError(result.error));
  return result.data;
}
