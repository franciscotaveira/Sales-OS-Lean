async function main() {
  const apiBaseUrl = process.env.LEAN_LAB_API_URL ?? 'http://localhost:4335';
  const response = await fetch(`${apiBaseUrl}/health`);

  if (!response.ok) {
    throw new Error(`API Lab indisponível: ${response.status}`);
  }

  const body = await response.json();
  if (body.outboundMode !== 'stub' || body.capiMode !== 'disabled') {
    throw new Error('Guardrail do Lab violado: integrações externas não estão bloqueadas.');
  }

  console.log(`Lab OK: ${body.service} em ${body.environment}; outbound=${body.outboundMode}; capi=${body.capiMode}.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
