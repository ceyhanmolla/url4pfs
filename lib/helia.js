import { createHeliaHTTP } from '@helia/http';
import { MemoryBlockstore } from 'blockstore-core';
import { unixfs } from '@helia/unixfs';

export async function initHelia() {
  // Use memory blockstore only - no network, no IndexedDB issues
  const blockstore = new MemoryBlockstore();
  const helia = await createHeliaHTTP({
    blockstore
  });
  const uf = unixfs(helia);
  
  // Memory storage - works offline, data lost on refresh
  return { helia, blockstore, uf, usesPersistent: false };
}