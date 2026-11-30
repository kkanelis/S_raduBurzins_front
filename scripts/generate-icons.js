
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const source = 'image/rb-avatar_v2.svg'
const output = 'public/icons'

await mkdir(output, { recursive: true })

const sizes = [180, 192, 512]

for (const size of sizes) {
  await sharp(source)
    .resize(size, size)
    .png()
    .toFile(`${output}/rb-icon-${size}.png`)

  console.log(`Izveidota ${size}x${size} ikona`)
}

await sharp(source)
  .resize(384, 384)
  .extend({
    top: 64,
    bottom: 64,
    left: 64,
    right: 64,
    background: '#302832',
  })
  .resize(512, 512)
  .png()
  .toFile(`${output}/rb-icon-maskable-512.png`)

console.log('Izveidota maskable 512x512 ikona')
