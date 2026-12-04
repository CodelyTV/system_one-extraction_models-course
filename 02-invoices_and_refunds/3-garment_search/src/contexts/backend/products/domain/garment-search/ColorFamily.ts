import type { ProductColor } from "../Product";

type Shade = { hue: number; saturation: number; lightness: number };

const families: Record<string, (shade: Shade) => boolean> = {
	black: ({ lightness }) => lightness < 0.15,
	white: ({ lightness }) => lightness > 0.9,
	grey: ({ saturation, lightness }) =>
		saturation < 0.12 && lightness >= 0.15 && lightness <= 0.9,
	blue: ({ hue }) => hue >= 190 && hue < 260,
	green: ({ hue }) => hue >= 50 && hue < 190,
	brown: ({ hue, lightness }) => hue >= 10 && hue < 50 && lightness < 0.62,
	beige: ({ hue, lightness }) =>
		hue >= 25 && hue < 60 && lightness >= 0.6 && lightness <= 0.9,
	red: ({ hue, saturation, lightness }) =>
		(hue < 20 || hue >= 340) && saturation > 0.4 && lightness < 0.5,
	pink: ({ hue, lightness }) => (hue < 20 || hue >= 320) && lightness >= 0.6,
};

const familyAliases: Record<string, string> = { gray: "grey", cream: "beige" };

const tones: Record<string, (shade: Shade) => boolean> = {
	dark: ({ lightness }) => lightness < 0.4,
	light: ({ lightness }) => lightness > 0.5,
};

function shadeOf(hex: string): Shade {
	const [red, green, blue] = [1, 3, 5].map(
		(position) => parseInt(hex.slice(position, position + 2), 16) / 255,
	);
	const max = Math.max(red, green, blue);
	const min = Math.min(red, green, blue);
	const lightness = (max + min) / 2;
	const spread = max - min;

	if (spread === 0) {
		return { hue: 0, saturation: 0, lightness };
	}

	const saturation = spread / (1 - Math.abs(2 * lightness - 1));
	const sector =
		max === red
			? ((green - blue) / spread) % 6
			: max === green
				? (blue - red) / spread + 2
				: (red - green) / spread + 4;

	return { hue: (sector * 60 + 360) % 360, saturation, lightness };
}

export function colorsOfFamilies(
	colors: ProductColor[],
	words: string[],
): ProductColor[] {
	const wantedFamilies = words
		.map((word) => familyAliases[word] ?? word)
		.filter((word) => word in families);
	const wantedTones = words.filter((word) => word in tones);

	return colors.filter((color) => {
		const shade = shadeOf(color.hex);

		return (
			wantedFamilies.some((family) => families[family](shade)) &&
			wantedTones.every((tone) => tones[tone](shade))
		);
	});
}
