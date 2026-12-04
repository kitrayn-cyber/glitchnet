# Appearance architecture

`glitchnet-avatar-v1` remains the browser-local source of truth. Its existing numeric indices and unknown fields are preserved; ponytail, half-up and a fifth outfit are appended. The wardrobe saves all visible fields together and regenerates the existing `glitchnet-pfp-v1` PNG for older profile consumers. `normalizeAvatar` validates the shared model, while `assets/avatar/fashion.js` draws layered skin, hair, clothing, shoes and accessories from it. The wardrobe, animated portrait and Phaser walking atlas use the same renderer and palette. The original illustrated assets remain in the repository.

The illustrated room fallback still uses the cached portrait, and open room tabs need to be reloaded after a save. Side and rear walking views currently reuse the front character silhouette (the left view is mirrored); dedicated directional art is future work. Shoes are a fixed layer for now. See `FASHION-AGENT.md` for the ongoing backlog.
