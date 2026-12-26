import { spawn } from 'node:child_process'
import { join } from 'node:path'

export async function startService() {
  const child = spawn(process.execPath, [join(import.meta.dirname, 'main.ts'), '--port', '0', '--phone-port', '0', '--loopback'])
  let output = ''
  const hostUrl = await new Promise<string>((resolve, reject) => {
    const read = (chunk: Buffer) => {
      output += chunk
      const url = output.match(/ready at (http:\/\/localhost:\d+)/)
      if (url) resolve(url[1])
    }
    child.stdout.on('data', read)
    child.stderr.on('data', read)
    child.on('exit', (code) => reject(new Error(`The service stopped with ${code}: ${output}`)))
  })
  return {
    hostUrl,
    readOutput: () => output,
    stop: () =>
      new Promise<void>((resolve) => {
        if (child.exitCode !== null || child.signalCode !== null) return resolve()
        child.once('exit', () => resolve())
        child.kill()
      }),
  }
}

export type Service = Awaited<ReturnType<typeof startService>>
