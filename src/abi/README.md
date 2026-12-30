# Contract ABIs

`CLUB36Core.json`, `CLUB36GlobalClub.json`, and `CLUB36Dashboard.json` are compiler-generated ABIs for the Solidity sources in `club36contract/contracts`, using solc 0.8.20, optimizer runs 200, and the Paris EVM target.

The frontend imports these ABI files through `src/lib/club36.js`. Regenerate them whenever the corresponding deployed contract source changes. `ERC20.json` contains the token methods used by the frontend.
