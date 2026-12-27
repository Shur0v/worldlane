import Image from 'next/image';

const dimensions: Record<string, [number, number]> = {
  '2b4a4': [15.2257, 16.3283],
  '68106': [30.4661, 30.4583],
  ab374: [24, 24],
  '4814d': [14, 14],
  '8168d': [11.0607, 6.59099],
  '608bb': [16.5, 17.4167],
  ff311: [38, 22],
  aa6ba: [38, 22],
  '735eb': [200, 1],
  '070e0': [392, 1],
  f540b: [12.3605, 6.74901],
  "3f9c5": [57.6531, 55.3687],
  '14e69': [52, 52], 'd06fc': [52, 52], '3e6e9': [52, 52],
  '9d747': [30, 30], '65709': [30, 30], 'd5039': [20, 20], 'ed438': [13.3333, 13.3333],
  'f0d1b': [20, 20], '26bfa': [20, 20],
  '8dd26': [13.3333, 13.3333],
  be8ae: [20, 20],
  f0019: [20, 20],
  d6f38: [52, 52],
  a3a7a: [52, 52],
  '74b0f': [20.4147, 16.7999],
  b615f: [30, 30],
  d3f9b: [30, 30],
  a5020: [20, 20],
  dd7dd: [52, 52], '71c26': [52, 52], '0f781': [52, 52], '5a42e': [20, 20],
};

/** Preserve each exported SVG's intrinsic geometry. */
export function DesignIcon({ name }: { name: string }) {
  const [width, height] = dimensions[name] || [40, 40];
  return (
    <Image
      src={`/images/home/${name}.svg`}
      width={width}
      height={height}
      alt=""
      unoptimized
    />
  );
}
