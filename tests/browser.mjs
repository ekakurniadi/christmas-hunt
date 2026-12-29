import { chromium } from 'playwright'

export function launchBrowser(gestures = false) {
  const args = ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader']
  if (gestures) args.push('--autoplay-policy=user-gesture-required')
  return chromium.launch({ args, executablePath: process.env.CHROMIUM_PATH || undefined })
}
