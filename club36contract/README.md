# CLUB36 Smart Contract Suite (Solidity ^0.8.20 — Zero External Imports)

Zero OpenZeppelin or external dependencies. Designed for BNB Smart Chain (BEP-20 USDT, 18 decimals).
Compiled cleanly with `solc 0.8.20`, `evmVersion: "paris"`, optimizer enabled (`runs: 200`).

## Contracts

| File | Contract | Deployed Size | EIP-170 Headroom | Role |
|---|---|---:|---:|---|
| `contracts/CLUB36Core.sol` | `CLUB36Core` | 21,120 bytes | 3,456 bytes | Registration (`$36`), seniority, 15-tier unilevel, 20-level single-leg + 10% income sharing, 5-level O(1) rank pool, `withdraw()`, whole-system pause |
| `contracts/CLUB36GlobalClub.sol` | `CLUB36GlobalClub` | 20,686 bytes | 3,890 bytes | 8 Global Club 3×3 FIFO auto-pool matrices (`9 × Entry` self-funding), Light Ladder + held upgrades, FIFO Star Club auto-entry, voluntary `$36` Basic Auto Re-entry, whole-system pause |
| `contracts/CLUB36Dashboard.sol` | `CLUB36Dashboard` | 17,236 bytes | 7,340 bytes | Stateless read-only Member & Admin Dashboard views + live dual-vault solvency flags |

## Deployment Order

1. Deploy `CLUB36Core(address _usdtToken, address _rootAccount)`.
2. Deploy `CLUB36GlobalClub(address _coreAddress)`.
3. As the `CLUB36Core` owner, call `core.setGlobalClubModule(address _clubAddress)`.
4. Deploy `CLUB36Dashboard(address _coreAddress, address _clubAddress)`.

## Locked Key Rules

- **Per-registration `$36` split:** T1 `$17` + T2–T15 `$8` + 20-level Single-Leg `$4` (`$0.20 × 20`, 10% income sharing) + 5-level Rank Pool `$2` (`$0.40`/rank) + Global Club Pool `$5`.
- **No owner withdrawal of missed funds:** Missing/unqualified unilevel, Single-Leg, and 10% Club shares route to locked `globalClubPool`. Empty rank pools route to locked `poolReserve` (rollover-only via `rolloverPoolReserve`).
- **8 Global Clubs (`9 × Entry` self-funding budgets, Light Ladder conditions):**
  - 1. Star Club (`$15`): `$50` Up + `$52` Auto-W + `$15` Re-entry + `$18` 10% Dist = `$135` | `0 directs / 0 team`
  - 2. Super Star (`$50`): `$200` + `$140` + `$50` + `$60` = `$450` | `3 directs / 0 team`
  - 3. Mega Star (`$200`): `$500` + `$860` + `$200` + `$240` = `$1,800` | `3 directs / 10 team`
  - 4. Royal Star (`$500`): `$2,000` + `$1,400` + `$500` + `$600` = `$4,500` | `5 directs / 25 team`
  - 5. Global Star (`$2,000`): `$10,000` + `$3,600` + `$2,000` + `$2,400` = `$18,000` | `7 directs / 50 team`
  - 6. Galaxy (`$10,000`): `$30,000` + `$38,000` + `$10,000` + `$12,000` = `$90,000` | `10 directs / 100 team`
  - 7. Universe (`$30,000`): `$100,000` + `$104,000` + `$30,000` + `$36,000` = `$270,000` | `12 directs / 200 team`
  - 8. Supreme Star (`$100,000`): `$0` + `$680,000` + `$100,000` + `$120,000` = `$900,000` | `15 directs / 400 team`
- **Lifetime holds (no expiry):** Unqualified Club owner `Auto-Withdrawal` is held in `pendingClubWithdrawal` until `3` directs. Unmet upgrades are held in `pendingUpgradeBalance` until Light Ladder requirements are met.
- **Whole-system `pause()`:** Halts registrations, withdrawals, claims, club entries, re-entries, and queue processors across both contracts until `unpause()`.

## Running Tests

```bash
npm install --no-save solc@0.8.20 ganache@7.9.2 ethers@6.13.4
node tests/test_locked_spec.js
```

> Always test thoroughly on **BSC Testnet** and obtain an independent smart-contract security audit before deploying with real funds on mainnet.
