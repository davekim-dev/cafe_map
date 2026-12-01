// 고객 화면에서 사용하는 한글 조사 자동 선택 기능
// 카페 이름의 마지막 글자에 받침이 있는지 확인해요.

export function withParticle(word, particles) {
  const name = String(word ?? '').trim()
  const [withBatchim, withoutBatchim] = particles.split('/')

  if (!name) return ''

  // 이름의 마지막 글자를 확인해요.
  const lastCode = name.charCodeAt(name.length - 1)

  // 마지막 글자가 한글이 아니면 두 조사를 함께 표시해요.
  if (lastCode < 0xAC00 || lastCode > 0xD7A3) {
    return `${name}(${withBatchim})${withoutBatchim}`
  }

  // 한글 글자의 받침 유무를 확인해요.
  const hasBatchim = (lastCode - 0xAC00) % 28 !== 0

  // 받침이 있으면 은/이, 없으면 는/가를 붙여요.
  return name + (hasBatchim ? withBatchim : withoutBatchim)
}