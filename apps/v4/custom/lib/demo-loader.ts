import { demoManifestByName } from './demo-manifest'

function isUpstreamBackedDemo(name: string) {
  const entry = demoManifestByName.get(name)
  return entry?.mode === 'upstream' && entry.requiresLocalWrapper !== false
}

export async function loadDemoComponent(name: string) {
  try {
    return await import(`@/custom/demos/${name}.vue`)
  }
  catch {
    return import(`@/components/demo/${name}.vue`)
  }
}

export async function loadDemoSource(name: string, language = 'vue') {
  if (isUpstreamBackedDemo(name))
    return (await import(`@/components/demo/${name}.${language}?raw`)).default

  try {
    return (await import(`@/custom/demos/${name}.${language}?raw`)).default
  }
  catch {
    return (await import(`@/components/demo/${name}.${language}?raw`)).default
  }
}
