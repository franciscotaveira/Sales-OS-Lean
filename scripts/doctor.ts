import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const requiredFiles = ['package.json', 'pnpm-lock.yaml', '.env.example', 'prisma/schema.prisma'];
const missingFiles = requiredFiles.filter((file) => !existsSync(resolve(process.cwd(), file)));

if (missingFiles.length > 0) {
  console.error(`Bootstrap incompleto. Arquivos ausentes: ${missingFiles.join(', ')}`);
  process.exit(1);
}

const outboundMode = process.env.OUTBOUND_MODE ?? 'stub';
const capiMode = process.env.CAPI_MODE ?? 'disabled';

if (outboundMode !== 'stub' || capiMode !== 'disabled') {
  console.error('Doctor bloqueou o ambiente: o bootstrap local só permite OUTBOUND_MODE=stub e CAPI_MODE=disabled.');
  process.exit(1);
}

console.log('Doctor OK: bootstrap versionado e integrações externas bloqueadas no ambiente local.');
