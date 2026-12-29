const assert = require("assert");
const fs = require("fs");
const solc = require("solc");
const ganache = require("ganache");
const { ethers } = require("ethers");

const usd = (s) => ethers.parseUnits(s, 18);

const MOCKS = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import "./CLUB36Core.sol";

contract MockUSDT {
    string public name = "Mock USDT";
    string public symbol = "USDT";
    uint8 public decimals = 18;
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
        totalSupply += amount;
    }
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }
    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "bal");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "bal");
        require(allowance[from][msg.sender] >= amount, "allow");
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract NonStandardToken {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    function mint(address to, uint256 amount) external { balanceOf[to] += amount; }
    function approve(address spender, uint256 amount) external { allowance[msg.sender][spender] = amount; }
    function transfer(address to, uint256 amount) external {
        require(balanceOf[msg.sender] >= amount, "bal");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
    }
    function transferFrom(address from, address to, uint256 amount) external {
        require(balanceOf[from] >= amount, "bal");
        require(allowance[from][msg.sender] >= amount, "allow");
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
    }
}

contract MaliciousUSDT is IERC20 {
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    CLUB36Core public target;
    bool public attackOnTransfer;
    function setTarget(address _t, bool _a) external { target = CLUB36Core(_t); attackOnTransfer = _a; }
    function mint(address to, uint256 amount) external { balanceOf[to] += amount; totalSupply += amount; }
    function approve(address s, uint256 a) external returns (bool) { allowance[msg.sender][s] = a; return true; }
    function transfer(address to, uint256 amount) external returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        if (attackOnTransfer) {
            attackOnTransfer = false;
            target.withdraw();
        }
        return true;
    }
    function transferFrom(address f, address to, uint256 a) external returns (bool) {
        allowance[f][msg.sender] -= a;
        balanceOf[f] -= a;
        balanceOf[to] += a;
        return true;
    }
}
`;

function compileAll() {
  const input = {
    language: "Solidity",
    sources: {
      "Mocks.sol": { content: MOCKS },
      "CLUB36Core.sol": { content: fs.readFileSync(require("path").join(__dirname, "../contracts/CLUB36Core.sol"), "utf8") },
      "CLUB36GlobalClub.sol": { content: fs.readFileSync(require("path").join(__dirname, "../contracts/CLUB36GlobalClub.sol"), "utf8") },
      "CLUB36Dashboard.sol": { content: fs.readFileSync(require("path").join(__dirname, "../contracts/CLUB36Dashboard.sol"), "utf8") }
    },
    settings: {
      optimizer: { enabled: true, runs: 200 },
      evmVersion: "paris",
      outputSelection: { "*": { "*": ["abi", "evm.bytecode.object", "evm.deployedBytecode.object"] } }
    }
  };
  const out = JSON.parse(solc.compile(JSON.stringify(input)));
  const errs = (out.errors || []).filter((e) => e.severity === "error");
  const warns = (out.errors || []).filter((e) => e.severity !== "error");
  if (warns.length) console.log("WARNINGS:", warns.map((w) => w.formattedMessage).join("\n"));
  if (errs.length) {
    console.error("ERRORS:", errs.map((e) => e.formattedMessage).join("\n"));
    process.exit(1);
  }
  return out.contracts;
}

async function deploy(contracts, file, name, signer, ...args) {
  const c = contracts[file][name];
  const f = new ethers.ContractFactory(c.abi, c.evm.bytecode.object, signer);
  const inst = await f.deploy(...args);
  await inst.waitForDeployment();
  return inst;
}

async function checkDualSolvency(usdt, core, club, label) {
  const coreBal = await usdt.balanceOf(await core.getAddress());
  const coreLiab = await core.totalAccountedLiabilities();
  assert.strictEqual(coreBal, coreLiab, `CORE solvency mismatch [${label}]: bal=${coreBal} liab=${coreLiab}`);

  const clubBal = await usdt.balanceOf(await club.getAddress());
  const clubLiab = await club.totalModuleLiabilities();
  assert.strictEqual(clubBal, clubLiab, `CLUB solvency mismatch [${label}]: bal=${clubBal} liab=${clubLiab}`);
}

async function expectRevert(promise, label) {
  let failed = false;
  try {
    const tx = await promise;
    if (tx && tx.wait) await tx.wait();
  } catch {
    failed = true;
  }
  assert.strictEqual(failed, true, `Expected revert: ${label}`);
}

async function main() {
  const contracts = compileAll();
  for (const [f, n] of [
    ["CLUB36Core.sol", "CLUB36Core"],
    ["CLUB36GlobalClub.sol", "CLUB36GlobalClub"],
    ["CLUB36Dashboard.sol", "CLUB36Dashboard"]
  ]) {
    const sz = contracts[f][n].evm.deployedBytecode.object.length / 2;
    assert(sz <= 24576, `${n} exceeds EIP-170`);
    console.log(`Compiled ${n}: ${sz} bytes (${24576 - sz} bytes headroom)`);
  }

  const provider = new ethers.BrowserProvider(
    ganache.provider({
      wallet: { totalAccounts: 45, defaultBalance: 100000 },
      chain: { hardfork: "shanghai" },
      logging: { quiet: true }
    })
  );
  provider.pollingInterval = 5;

  const accounts = await provider.listAccounts();
  const signers = await Promise.all(accounts.map((a) => provider.getSigner(a.address)));
  const owner = signers[0];
  const root = signers[1];

  const usdt = await deploy(contracts, "Mocks.sol", "MockUSDT", owner);
  const core = await deploy(contracts, "CLUB36Core.sol", "CLUB36Core", owner, await usdt.getAddress(), root.address);
  const club = await deploy(contracts, "CLUB36GlobalClub.sol", "CLUB36GlobalClub", owner, await core.getAddress());
  const dash = await deploy(contracts, "CLUB36Dashboard.sol", "CLUB36Dashboard", owner, await core.getAddress(), await club.getAddress());

  await (await core.connect(owner).setGlobalClubModule(await club.getAddress())).wait();

  const coreAddr = await core.getAddress();
  const clubAddr = await club.getAddress();

  async function reg(signer, sponsorAddr) {
    await (await usdt.mint(signer.address, usd("36"))).wait();
    await (await usdt.connect(signer).approve(coreAddr, usd("36"))).wait();
    await (await core.connect(signer).register(sponsorAddr)).wait();
  }

  async function enterClub(signer, clubId, amountStr) {
    await (await usdt.mint(signer.address, usd(amountStr))).wait();
    await (await usdt.connect(signer).approve(clubAddr, usd(amountStr))).wait();
    await (await club.connect(signer).enterClubWithUSDT(clubId)).wait();
  }

  // Verify owner withdrawal functions are COMPLETELY REMOVED from CLUB36Core ABI
  const coreFnNames = core.interface.fragments.filter((f) => f.type === "function").map((f) => f.name);
  assert(!coreFnNames.includes("withdrawUnclaimedPool"), "withdrawUnclaimedPool must not exist");
  assert(!coreFnNames.includes("withdrawPoolReserve"), "withdrawPoolReserve must not exist");

  // Test 1: Member #2 routes $8 missing T2-T15 + $4 missing/unqualified SL + $5 Club = $17 directly to locked globalClubPool!
  await reg(signers[2], root.address);
  assert.strictEqual(await core.claimableBalance(root.address), usd("17"));
  assert.strictEqual(await core.globalClubPool(), usd("17")); // $5 base + $8 missing T2-15 + $4 SL
  assert.strictEqual(await core.totalCommunityPoolRouted(), usd("12"));
  assert.strictEqual(await core.poolReserve(), usd("2"));
  await checkDualSolvency(usdt, core, club, "after member #2");
  console.log("PASS Test 1: Missed T2-15 & SL ($12) routed to locked globalClubPool ($17 total); owner withdrawals removed");

  // Test 2: Exact 9*Entry self-funding table & Light Ladder requirements for ALL 8 clubs
  const expected = [
    [1, "Star Club", "15", "135", "50", "52", "15", "18", 0n, 0n],
    [2, "Super Star Club", "50", "450", "200", "140", "50", "60", 3n, 0n],
    [3, "Mega Star Club", "200", "1800", "500", "860", "200", "240", 3n, 10n],
    [4, "Royal Star Club", "500", "4500", "2000", "1400", "500", "600", 5n, 25n],
    [5, "Global Star Club", "2000", "18000", "10000", "3600", "2000", "2400", 7n, 50n],
    [6, "Galaxy Club", "10000", "90000", "30000", "38000", "10000", "12000", 10n, 100n],
    [7, "Universe Club", "30000", "270000", "100000", "104000", "30000", "36000", 12n, 200n],
    [8, "Supreme Star Club", "100000", "900000", "0", "680000", "100000", "120000", 15n, 400n]
  ];
  for (const [id, name, entry, total, upg, autoW, re, ten, minD, minT] of expected) {
    const cfg = await club.getClubConfig(id);
    assert.strictEqual(cfg.name, name);
    assert.strictEqual(cfg.entry, usd(entry));
    assert.strictEqual(cfg.total, usd(total));
    assert.strictEqual(cfg.total, cfg.entry * 9n);
    assert.strictEqual(cfg.upgrade, usd(upg));
    assert.strictEqual(cfg.autoWithdrawal, usd(autoW));
    assert.strictEqual(cfg.reEntry, usd(re));
    assert.strictEqual(cfg.tenPercentDist, usd(ten));
    assert.strictEqual(cfg.upgrade + cfg.autoWithdrawal + cfg.reEntry + cfg.tenPercentDist, cfg.total);
    assert.strictEqual(cfg.tenPercentDist % 12n, 0n);
    assert.strictEqual(cfg.minDirects, minD);
    assert.strictEqual(cfg.minTeam, minT);
  }
  console.log("PASS Test 2: All 8 Clubs exact 9*Entry self-funding budgets and Light Ladder verified");

  // Register s3..s14 (root has 3 directs: s2, s3, s4; s2 gets 10 directs: s5..s14)
  await reg(signers[3], root.address);
  await reg(signers[4], root.address);
  for (let i = 5; i <= 14; i++) await reg(signers[i], signers[2].address);
  for (let i = 15; i <= 30; i++) await reg(signers[i], signers[14].address);

  // Test 3: Club 1 PROVEN VAULT LOOP ($195 -> $75 -> $195 -> $75 -> $195 -> $75) WITH ZERO SHORTFALL!
  const rootClaimPre = await core.claimableBalance(root.address);
  const s2ClaimPre = await core.claimableBalance(signers[2].address);
  const poolPre = await core.globalClubPool();

  // Put s3 (0 directs -> UNQUALIFIED) at pos 1, root (3 directs -> QUALIFIED) at pos 2, s2 (10 directs) at pos 3!
  // That tests BOTH held auto-withdrawal + held upgrade on pos 1 AND the vault loop across pos 1, 2, 3!
  await enterClub(signers[3], 1, "15"); // pos 1 (s3, 0 directs)
  await enterClub(root, 1, "15");       // pos 2 (root, 3 directs, T1 #1)
  await enterClub(signers[2], 1, "15"); // pos 3 (s2, 10 directs, T1 #2)
  for (let i = 4; i <= 13; i++) await enterClub(signers[i], 1, "15"); // pos 4..13 -> completes pos 1 (s3)!

  // Verify pos 1 (s3, unqualified):
  //   - Vault dropped from $195 to EXACT $75 (5 * $15)!
  //   - $52 auto-withdrawal HELD in pendingClubWithdrawal[s3]
  //   - $50 Club 2 upgrade HELD in pendingUpgradeBalance[s3][2]
  //   - $15 re-entry placed at pos 14 (s3)!
  //   - 10% Dist ($18): $1.50 to root + $1.50 to s2 + $15.00 missed -> globalClubPool!
  assert.strictEqual(await club.clubReserve(1), usd("75"));
  assert.strictEqual(await club.pendingClubWithdrawal(signers[3].address), usd("52"));
  assert.strictEqual(await club.pendingUpgradeBalance(signers[3].address, 2), usd("50"));
  assert.strictEqual(await core.claimableBalance(root.address), rootClaimPre + usd("1.5"));
  assert.strictEqual(await core.claimableBalance(signers[2].address), s2ClaimPre + usd("1.5"));
  assert.strictEqual(await core.globalClubPool(), poolPre + usd("15")); // ZERO pulled from globalClubPool!
  assert.strictEqual(await club.getClubLength(1), 14n);
  assert.strictEqual(await club.getClubLength(2), 0n); // held, not yet entered!

  // Add 8 MORE external entries (pos 15..22) -> vault hits $195 -> pos 2 (root, QUALIFIED) settles -> vault back to $75!
  for (let i = 14; i <= 21; i++) await enterClub(signers[i], 1, "15");
  assert.strictEqual(await club.clubReserve(1), usd("75"));
  assert.strictEqual(await club.getClubLength(2), 1n); // root auto-upgraded to Club 2 pos 1!
  assert.strictEqual((await core.getMember(root.address)).currentClub, 2n);
  assert.strictEqual(await club.getWaitingCompletionCount(1), 0n);

  // Add 8 MORE external entries (pos 23..30) -> pos 3 (s2, 10 directs) settles -> vault EXACT $75 again!
  for (let i = 22; i <= 29; i++) await enterClub(signers[i], 1, "15");
  assert.strictEqual(await club.clubReserve(1), usd("75"));
  assert.strictEqual(await club.getClubLength(2), 2n); // s2 also auto-upgraded to Club 2 pos 2!
  assert.strictEqual(await club.getWaitingCompletionCount(1), 0n);
  await checkDualSolvency(usdt, core, club, "after 3-cycle Club 1 vault loop");
  console.log("PASS Test 3: Club 1 vault loop ($195->$75->$195->$75->$195->$75) with ZERO shortfall & ZERO waiting!");

  // Test 4: Held Auto-Withdrawal ($52) & Held Club 2 Upgrade ($50) claimed once s3 reaches 3 directs
  await expectRevert(club.connect(signers[3]).claimPendingClubWithdrawal(), "unqualified auto-W claim");
  await expectRevert(club.connect(signers[3]).claimPendingUpgrade(signers[3].address, 2), "unqualified C2 upgrade claim");
  await reg(signers[31], signers[3].address);
  await reg(signers[32], signers[3].address);
  await reg(signers[33], signers[3].address); // s3 now has 3 directs!
  const s3BalPre = await core.claimableBalance(signers[3].address);
  await (await club.connect(signers[3]).claimPendingClubWithdrawal()).wait();
  await (await club.connect(signers[3]).claimPendingUpgrade(signers[3].address, 2)).wait();
  assert.strictEqual(await core.claimableBalance(signers[3].address), s3BalPre + usd("52"));
  assert.strictEqual(await club.pendingUpgradeBalance(signers[3].address, 2), 0n);
  assert.strictEqual(await club.getClubLength(2), 3n); // s3 entered Club 2 pos 3!
  // Check Light Ladder blocks s3 from Club 3 manually (s3 has 3 directs, only 3 team < 10 required!)
  await expectRevert(club.connect(signers[3]).enterClubWithUSDT(3), "Club 3 needs 10 team");
  await checkDualSolvency(usdt, core, club, "after s3 claims held payout and upgrade");
  console.log("PASS Test 4: Lifetime-held auto-withdrawal & Club 2 upgrade released on 3 directs; Club 3 team gate enforced");

  // Test 5: Permissionless FIFO Star Club Auto-Entry from locked globalClubPool
  const cursorBefore = await club.club1AutoEntryCursor();
  const poolBeforeAuto = await core.globalClubPool();
  const c1LenBefore = await club.getClubLength(1);
  // Process up to 2 new entries (scans past already-entered members s1..s29 automatically!)
  await (await club.connect(signers[33]).processClub1AutoEntries(2, 40)).wait();
  assert((await club.club1AutoEntryCursor()) > cursorBefore);
  assert.strictEqual(await club.getClubLength(1), c1LenBefore + 2n); // s30, s31 auto-entered from globalClubPool!
  assert.strictEqual(await core.globalClubPool(), poolBeforeAuto - usd("30"));
  assert.strictEqual(await club.hasEnteredClub1(signers[30].address), true);
  assert.strictEqual(await club.hasEnteredClub1(signers[31].address), true);
  await checkDualSolvency(usdt, core, club, "after FIFO Club 1 auto-entry");
  console.log("PASS Test 5: Permissionless FIFO Club 1 auto-entry pulled exact $30 for s30 & s31");

  // Test 6: Voluntary Basic $36 Auto Re-entry (Self-ID, directReferralsCount NOT inflated, $17 T1 + $5+ Club)
  const s2DirectsPre = (await core.getMember(signers[2].address)).directReferralsCount;
  const rootTeamPre = (await core.getMember(root.address)).totalTeamCount;
  await (await usdt.mint(signers[2].address, usd("36"))).wait();
  await (await usdt.connect(signers[2]).approve(clubAddr, usd("36"))).wait();
  await (await club.connect(signers[2]).fundReentryReserve(usd("36"))).wait();
  assert.strictEqual((await core.getMember(signers[2].address)).directReferralsCount, s2DirectsPre);
  assert.strictEqual((await core.getMember(root.address)).totalTeamCount, rootTeamPre + 1n);
  assert.strictEqual((await dash.getMemberReentryHistory(signers[2].address)).length, 1);
  await checkDualSolvency(usdt, core, club, "after Basic $36 auto re-entry");
  console.log("PASS Test 6: Voluntary Basic $36 Auto Re-entry verified with dual solvency");

  // Test 7: Full-System Emergency pause() (halts BOTH register/entries AND withdraw/claims!)
  await (await core.connect(owner).pause()).wait();
  await expectRevert(core.connect(root).withdraw(), "core withdraw paused");
  await expectRevert(reg(signers[34], root.address), "core register paused");
  await expectRevert(core.connect(owner).rolloverPoolReserve(3, 0, usd("1")), "rollover paused");
  await (await core.connect(owner).unpause()).wait();
  const isPausedAfter = await core.paused();
  const prAfter = await core.poolReserve();
  console.log(`  [debug] paused=${isPausedAfter}, poolReserve=${prAfter}, owner=${await core.owner()}, caller=${owner.address}`);
  await (await core.connect(owner).rolloverPoolReserve(3, 0, usd("1"))).wait();

  await (await club.connect(owner).pause()).wait();
  await expectRevert(club.connect(signers[32]).processClub1AutoEntries(1, 5), "club auto entry paused");
  await expectRevert(club.connect(root).enterClubWithUSDT(1), "club enter paused");
  await (await club.connect(owner).unpause()).wait();
  console.log("PASS Test 7: Whole-system emergency pause verified on both Core and GlobalClub");

  // Test 8: Dashboard totals & dual solvency flags
  const totals = await dash.getGlobalPlatformTotals();
  assert.strictEqual(totals.coreSolvencyOk, true);
  assert.strictEqual(totals.moduleSolvencyOk, true);
  const allStats = await dash.getAllClubsStats();
  assert.strictEqual(allStats[0].completedPositions, 3n);
  assert.strictEqual(allStats[7].minDirects, 15n);
  assert.strictEqual(allStats[7].minTeam, 400n);
  const [, , , pendingUp] = await dash.getMemberClubSummary(signers[3].address);
  assert.strictEqual(pendingUp[1], 0n); // claimed!
  console.log("PASS Test 8: CLUB36Dashboard reports exact totals & live solvency checks");

  // Test 9: Updated CLUB36Core Reentrancy & Non-Standard ERC20 regression
  const malUsdt = await deploy(contracts, "Mocks.sol", "MaliciousUSDT", owner);
  const malCore = await deploy(contracts, "CLUB36Core.sol", "CLUB36Core", owner, await malUsdt.getAddress(), root.address);
  await (await malUsdt.mint(signers[2].address, usd("36"))).wait();
  await (await malUsdt.connect(signers[2]).approve(await malCore.getAddress(), usd("36"))).wait();
  await (await malCore.connect(signers[2]).register(root.address)).wait();
  await (await malUsdt.setTarget(await malCore.getAddress(), true)).wait();
  await expectRevert(malCore.connect(root).withdraw(), "reentrant withdraw");

  const nsToken = await deploy(contracts, "Mocks.sol", "NonStandardToken", owner);
  const nsCore = await deploy(contracts, "CLUB36Core.sol", "CLUB36Core", owner, await nsToken.getAddress(), root.address);
  await (await nsToken.mint(signers[2].address, usd("36"))).wait();
  await (await nsToken.connect(signers[2]).approve(await nsCore.getAddress(), usd("36"))).wait();
  await (await nsCore.connect(signers[2]).register(root.address)).wait();
  await (await nsCore.connect(root).withdraw()).wait();
  assert.strictEqual(await nsToken.balanceOf(root.address), usd("17"));
  console.log("PASS Test 9: Reentrancy guard & non-standard ERC-20 regression verified");

  console.log("\nALL 9 LOCKED-SPEC TEST SUITES PASSED WITH 100% 1-WEI DUAL-VAULT SOLVENCY!");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
