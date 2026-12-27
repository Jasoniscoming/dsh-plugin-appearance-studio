# Third-party notices

Appearance Studio's own source code is licensed under the MIT License in
`LICENSE`. The following materials are distributed under separate terms.

## dsh-ppt presentation catalogue

`src/presentation-themes.generated.js` and the generated browser bundle contain
a derived snapshot of the theme catalogue and font-pairing definitions from
`dsh-ppt` 1.3.2 (<https://github.com/STARDUSTLC666/dsh-ppt>), Copyright (c) 2026
stardustlc, used under the MIT License. The theme names, palettes, font stacks,
and cover-pattern geometry originate in that project; this plugin adapts them
to DeepSeek Harness's interface tokens and background surfaces.

The upstream MIT License text follows:

```text
MIT License

Copyright (c) 2026 stardustlc

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Fonts

`assets/fonts/KingHwa_OldSong-v3.0.ttf` is the unmodified official KingHwa
OldSong v3.0 font from 活字库 (huozi.cool). It is **not** covered by this
project's MIT License. Its source, authenticity hash, permitted use, and
redistribution conditions are recorded in `assets/fonts/README.md`.

Apple SF Pro and Microsoft YaHei are not included. The plugin can name those
system fonts in CSS where the host platform already provides them.
