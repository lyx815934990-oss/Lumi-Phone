import fs from 'fs'

const path = 'src/phone/apps/wechat/stickers/ChatEmojiPickerPanel.tsx'
let s = fs.readFileSync(path, 'utf8')

// Unify sticker grids that already use aspect-square (cols-8 gap-3)
s = s.replaceAll(
  'className="grid grid-cols-8 gap-3 pb-1"',
  'className="grid grid-cols-4 gap-2 pb-1"',
)
// Seoul 5-col
s = s.replaceAll(
  'className="grid grid-cols-5 gap-x-3 gap-y-4 pb-1"',
  'className="grid grid-cols-4 gap-2 pb-1"',
)
// Nokia 5-col
s = s.replaceAll(
  'className="grid grid-cols-5 gap-1 pb-1"',
  'className="grid grid-cols-4 gap-2 pb-1"',
)
// Magazine gap-4 -> gap-2
s = s.replaceAll(
  'className="grid grid-cols-4 gap-4 pb-1"',
  'className="grid grid-cols-4 gap-2 pb-1"',
)
// Animation delays based on 8 cols -> 4
s = s.replaceAll('(idx % 8) * 20', '(idx % 4) * 20')
s = s.replaceAll('Math.floor(idx / 8) * 60', 'Math.floor(idx / 4) * 60')

// Pixel sticker block: tiny 16px icons -> default 4-col aspect-square
const pixelOld = `                <div className="grid grid-cols-8 gap-1 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="flex h-7 w-full items-center justify-center border-0 bg-transparent p-0"
                      role="listitem"
                      style={{
                        animation: \`wxPixelMenuReveal \${PIXEL.enterMs}ms steps(\${PIXEL.steps}) both\`,
                        animationDelay: \`\${Math.min(idx, 24) * 40}ms\`,
                      }}
                    >
                      <img
                        src={item.url}
                        alt=""
                        width={16}
                        height={16}
                        className="h-4 w-4 object-contain"
                        style={{ imageRendering: 'pixelated' }}
                        draggable={false}
                      />
                    </Pressable>
                  ))}
                </div>`

const pixelNew = `                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden border-0 bg-transparent p-0"
                      role="listitem"
                      style={{
                        animation: \`wxPixelMenuReveal \${PIXEL.enterMs}ms steps(\${PIXEL.steps}) both\`,
                        animationDelay: \`\${Math.min(idx, 24) * 40}ms\`,
                      }}
                    >
                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          style={{ imageRendering: 'pixelated' }}
                          draggable={false}
                        />
                      </div>
                    </Pressable>
                  ))}
                </div>`

if (!s.includes(pixelOld)) {
  console.error('pixel sticker block not found')
  process.exit(1)
}
s = s.replace(pixelOld, pixelNew)

// Receipt sticker block
const receiptOld = `                <div className="grid grid-cols-8 gap-y-1 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="flex h-9 w-full items-center justify-center border-0 bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderBottom: \`1px dashed \${RECEIPT.rule}\`,
                        animation: \`wxReceiptPrintRow \${RECEIPT.printMs}ms ease-out both\`,
                        animationDelay: \`\${Math.floor(idx / 4) * 60}ms\`,
                      }}
                    >
                      <img src={item.url} alt="" className="h-6 w-6 object-contain" draggable={false} />
                    </Pressable>
                  ))}
                </div>`

const receiptNew = `                <div className="grid grid-cols-4 gap-2 pb-1">
                  {activeSticker.items.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      type="button"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => onPickSticker({ url: item.url, description: item.description })}
                      className="overflow-hidden border-0 bg-transparent p-0"
                      role="listitem"
                      style={{
                        borderBottom: \`1px dashed \${RECEIPT.rule}\`,
                        animation: \`wxReceiptPrintRow \${RECEIPT.printMs}ms ease-out both\`,
                        animationDelay: \`\${Math.floor(idx / 4) * 60}ms\`,
                      }}
                    >
                      <div className="aspect-square">
                        <img src={item.url} alt="" className="h-full w-full object-contain" draggable={false} />
                      </div>
                    </Pressable>
                  ))}
                </div>`

if (!s.includes(receiptOld)) {
  console.error('receipt sticker block not found')
  // show nearby for debug
  const i = s.indexOf('grid grid-cols-8 gap-y-1')
  console.log('idx', i, s.slice(i, i + 200))
  process.exit(1)
}
s = s.replace(receiptOld, receiptNew)

// Nokia sticker: shrink 16px imgs -> full aspect-square (grid already replaced to cols-4)
const nokiaOld = `                      <div className="flex aspect-square items-center justify-center">
                        <img
                          src={item.url}
                          alt=""
                          width={16}
                          height={16}
                          className="object-contain"
                          style={{ width: 16, height: 16, imageRendering: 'pixelated' }}
                          draggable={false}
                        />
                      </div>`

const nokiaNew = `                      <div className="aspect-square">
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-contain"
                          style={{ imageRendering: 'pixelated' }}
                          draggable={false}
                        />
                      </div>`

if (!s.includes(nokiaOld)) {
  console.error('nokia sticker img block not found')
  process.exit(1)
}
s = s.replace(nokiaOld, nokiaNew)

fs.writeFileSync(path, s)

const stickerGrids = [...s.matchAll(/aria-label="表情包列表"[\s\S]{0,220}className="grid ([^"]+)"/g)]
console.log('sticker grids:')
for (const m of stickerGrids) console.log(' -', m[1])
console.log('done')
