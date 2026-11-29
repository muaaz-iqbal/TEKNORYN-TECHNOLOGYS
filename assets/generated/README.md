# Generated decorative artwork

Created for TEKNORYN TECHNOLOGIES on 2026-11-29 with the session's image-generation tool.

| Original | Purpose |
| --- | --- |
| `vision-ribbon.png` | One continuous metallic blue and cyan-glass ribbon on navy; abstract creative/engineering decoration |
| `precision-layers.png` | Floating frosted-glass/azure architectural layers; abstract structural/design study |

Both are **AI-generated illustrations**, not photographs, delivered client products, business premises or performance evidence. They contain no logos/text/people. The supplied approved TEKNORYN brand is separate and unchanged.

`public/art/` contains center-cover 16:9 WebP derivatives at 1440×810 (quality 83) and 720×405 (quality 79). Generated source dimensions differ; derivatives are deliberate layout crops. Use `DecorativeArt` for responsive loading with empty alt text. Artwork has no essential information; the craft panel explicitly discloses its generated/decorative nature. README screenshots show the actual rendered website, not a generated UI mockup.

Recreate derivatives from these originals with the installed `sharp` package:

```sh
node --input-type=module <<'JS'
import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
await mkdir('public/art',{recursive:true});
for (const name of ['vision-ribbon','precision-layers']) {
  for (const [width,height,quality,suffix] of [[1440,810,83,''],[720,405,79,'-small']]) {
    await sharp(`assets/generated/${name}.png`)
      .resize(width,height,{fit:'cover'})
      .webp({quality})
      .toFile(`public/art/${name}${suffix}.webp`);
  }
}
JS
```
