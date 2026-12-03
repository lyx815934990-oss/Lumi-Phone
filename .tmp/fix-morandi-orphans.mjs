import fs from 'node:fs'

const nl = (s) => s.replace(/\r\n/g, '\n')

function fixOrphans(path, flag) {
  let s = nl(fs.readFileSync(path, 'utf8'))
  let removed = 0
  let inserted = 0

  // Remove orphaned blocks that appear right after a completed ternary `)}`
  // Pattern: `)}\n <indent>) : flag ? (` ... next `)}` that closes the orphan duplicate
  const orphanRe = new RegExp(
    String.raw`(\)\})(\n)([ \t]*)\) : ${flag} \? \([\s\S]*?\n\3\)\}`,
    'g',
  )
  s = s.replace(orphanRe, (_, close) => {
    removed++
    return close
  })

  // Insert morandi arm after summerPool(Chrome) arms that aren't followed by morandi
  // Match: ) : summerX ? ( BODY ) : NEXT
  // where NEXT is not morandi
  const summerFlag = flag === 'morandiFogChrome' ? 'summerPoolChrome' : 'summerPool'
  const re = new RegExp(
    String.raw`(\) : ${summerFlag} \? \()([\s\S]*?)(\n[ \t]*\) : )(?!${flag})([a-zA-Z]+)`,
    'g',
  )

  s = s.replace(re, (full, open, body, mid, next) => {
    // Only inject for theme chains (vapor/nokia/etc), not random next tokens
    if (!/^(vapor|nokia|winXp|qq2008|dessert|popComic|otome)/.test(next) && next !== 'vaporChrome' && !next.endsWith('Chrome') && next !== 'vapor') {
      // allow vaporChrome, nokiaLcdChrome, etc.
      if (!next.includes('Chrome') && next !== 'vapor' && next !== 'nokia') return full
    }
    const mapped = body
      .replaceAll('summerPoolChrome', 'morandiFogChrome')
      .replaceAll('SummerPool', 'MorandiFog')
      .replaceAll('SUMMER_POOL', 'MORANDI_FOG')
      .replaceAll('summerPool', 'morandiFog')
      .replaceAll('MORANDI_FOG.primary', 'MORANDI_FOG.fogBlue')
      .replaceAll('MORANDI_FOG.glass', 'MORANDI_FOG.softWhite')
      .replaceAll('MORANDI_FOG.coral', 'MORANDI_FOG.pink')
      .replaceAll('MORANDI_FOG.yellow', 'MORANDI_FOG.fogBlue')
      .replaceAll('MORANDI_FOG.white', 'MORANDI_FOG.softWhite')
      .replaceAll('MORANDI_FOG.bgTop', 'MORANDI_FOG.bg')
    inserted++
    return `${open}${body}${mid}${flag} ? (${mapped}${mid}${next}`
  })

  fs.writeFileSync(path, s)
  console.log(path, { removed, inserted, stillOrphan: (s.match(new RegExp(`\\)\\}\\n\\s*\\) : ${flag}`)) || []).length })
}

fixOrphans('src/phone/apps/wechat/chatSettings/ChatTimeSettingsScreen.tsx', 'morandiFogChrome')
fixOrphans('src/phone/apps/wechat/chatSettings/ChatSettingsScreen.tsx', 'morandiFogChrome')
fixOrphans('src/phone/apps/wechat/characterPsyche/CharacterPsycheRadarSheet.tsx', 'morandiFog')

// Add PsycheMetricBar if (morandiFog) block after summerPool
{
  const path = 'src/phone/apps/wechat/characterPsyche/CharacterPsycheRadarSheet.tsx'
  let s = nl(fs.readFileSync(path, 'utf8'))
  if (!s.includes('if (morandiFog)')) {
    const summerBlock = s.match(/  if \(summerPool\) \{\n    return \([\s\S]*?\n    \)\n  \}\n\n  if \(vapor\) \{/)
    if (summerBlock) {
      const mapped = summerBlock[0]
        .replace('if (summerPool)', 'if (morandiFog)')
        .replaceAll('SummerPool', 'MorandiFog')
        .replaceAll('SUMMER_POOL', 'MORANDI_FOG')
        .replaceAll('summerPool', 'morandiFog')
        .replaceAll('MORANDI_FOG.coral', 'MORANDI_FOG.pink')
        .replaceAll('MORANDI_FOG.primary', 'MORANDI_FOG.fogBlue')
        .replace('if (vapor)', '<<<VAPOR>>>')
      // mapped ends with if (morandiFog) vapor - fix
      const insert = mapped.replace('<<<VAPOR>>>', 'if (vapor)')
      // Actually summerBlock includes `if (vapor) {` at end - mapped turns summerPool in that? vapor unchanged.
      // summerBlock ends with `if (vapor) {` - after replace summerPool only, still `if (vapor) {`
      // But we replaced the whole match - we need: summerBlock + morandi block, keeping vapor
      const onlySummer = summerBlock[0].replace(/\n\n  if \(vapor\) \{$/, '')
      const morandiOnly = onlySummer
        .replace('if (summerPool)', 'if (morandiFog)')
        .replaceAll('SummerPool', 'MorandiFog')
        .replaceAll('SUMMER_POOL', 'MORANDI_FOG')
        .replaceAll('summerPool', 'morandiFog')
        .replaceAll('MORANDI_FOG.coral', 'MORANDI_FOG.pink')
      s = s.replace(
        onlySummer + '\n\n  if (vapor) {',
        onlySummer + '\n\n' + morandiOnly + '\n\n  if (vapor) {',
      )
      // also add morandiFog to abnormal OR
      s = s.replace(
        `dessertMenu ||
      summerPool ||
      vapor ||`,
        `dessertMenu ||
      summerPool ||
      morandiFog ||
      vapor ||`,
      )
      fs.writeFileSync(path, s)
      console.log('psyche metric bar added', s.includes('if (morandiFog)'))
    } else {
      console.log('psyche summer block not found for metric bar')
    }
  } else {
    console.log('psyche already has if (morandiFog)')
  }
}

console.log('fix done')
