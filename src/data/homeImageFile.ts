// Resolve extensionless design asset IDs for both image URLs and crop keys.
const webpIds = new Set([
  '007bb', '00918', '00dcb', '036ee', '07987', '09190', '0a71e', '0b1d8', '0b282', '0b985',
  '1080d', '1299a', '134b5', '16b06', '1779e', '19fb8', '1ec87', '1edad', '1f6a5', '1f85f',
  '22028', '22b7b', '238b4', '25e10', '278f1', '2ebfa', '31db6', '339d4', '347ba', '3783f',
  '38f44', '3c395', '40d18', '41297', '46366', '4848e', '49893', '4dbd6', '4f64d', '50c8b',
  '510b1', '52b83', '5ce0b', '64ff6', '656e3', '65a0d', '667c8', '6a575', '6c987', '72cad',
  '7666a', '7a835', '7bee3', '7e767', '80ac6', '81b78', '8633e', '8b504', '8bbe7', '8e8ed',
  '9085c', '93225', '95fb9', '97eb3', '9941b', '9cd24', 'a022c', 'a3550', 'a6b25', 'a6da4',
  'a7284', 'a7e20', 'abe3b', 'ac532', 'b9765', 'bde26', 'beddf', 'bf4ca', 'bfa3b', 'c0d8c',
  'c5788', 'c5b79', 'c96b2', 'c9f91', 'ccf24', 'cfc87', 'd098f', 'd3ecc', 'd3fd6', 'd57d1',
  'd6210', 'd98fc', 'da26c', 'da34f', 'daf5b', 'dbbe5', 'dcbb6', 'dfbce', 'e087a', 'e1cb8',
  'e1da4', 'e609b', 'e619b', 'eaa50', 'ec214', 'ee9bb', 'f898b', 'fc216',
]);

export function homeImageFile(id: string) {
  return id + (webpIds.has(id) ? '.webp' : '.png');
}
