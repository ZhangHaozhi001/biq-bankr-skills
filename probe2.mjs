async function probe(label, url, init) {
  const t0 = Date.now();
  try {
    const r = await fetch(url, { ...init, signal: AbortSignal.timeout(60_000) });
    console.log(`${label}: HTTP ${r.status} in ${((Date.now()-t0)/1000).toFixed(1)}s`);
    await r.text();
  } catch (e) {
    console.log(`${label}: FAILED in ${((Date.now()-t0)/1000).toFixed(1)}s :: ${e.message} :: cause: ${e.cause?.message ?? 'none'} :: code: ${e.cause?.code ?? 'n/a'}`);
  }
}
await probe('rpc-direct', 'https://api.mainnet-beta.solana.com', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getLatestBlockhash' }) });
await probe('biq-direct', 'https://www.blockchainiq.co/api/x402/v1/sample');
