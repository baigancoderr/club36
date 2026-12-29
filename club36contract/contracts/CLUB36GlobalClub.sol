// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IERC20Minimal
 * @notice Minimal BEP-20 / ERC-20 interface with zero external dependencies.
 */
interface IERC20Minimal {
    function balanceOf(address account) external view returns (uint256);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 value) external returns (bool);
    function transfer(address to, uint256 value) external returns (bool);
    function transferFrom(address from, address to, uint256 value) external returns (bool);
}

/**
 * @title ICLUB36Core
 * @notice Minimal interface connecting Part 2 (CLUB36GlobalClub) to Part 1 (CLUB36Core).
 */
interface ICLUB36Core {
    struct Member {
        uint256 memberId;
        address sponsor;
        address wallet;
        uint256 registrationTime;
        bool isRegistered;
        uint256 directReferralsCount;
        uint256 totalTeamCount;
        uint8 rank;
        uint8 currentClub;
        uint256 seniorityNumber;
    }

    function usdt() external view returns (address);
    function seniorityListLength() external view returns (uint256);
    function seniorityList(uint256 _index) external view returns (address);
    function globalClubPool() external view returns (uint256);
    function getMember(address _member) external view returns (Member memory);

    function setMemberCurrentClub(address _member, uint8 _club) external;
    function releaseGlobalClubPool(address _to, uint256 _amount) external;
    function depositAndCreditMember(address _member, uint256 _amount) external;
    function depositToGlobalClubPool(uint256 _amount) external;
    function debitBalanceToModule(address _member, uint256 _amount) external;
    function executeAutoReentry(address _member, address _sponsor)
        external
        returns (uint256 newPositionId, uint256 newSeniorityNumber);
}

/**
 * @title CLUB36GlobalClub (Part 2)
 * @notice Eight Global Club 3x3 FIFO Auto-Pool Matrices rebalanced to exact `9 * Entry`
 *         self-funding budgets (zero deficit forever), Light Ladder team conditions with
 *         lifetime held upgrades, permissionless FIFO Star Club auto-entry from locked
 *         `globalClubPool`, Basic $36 Auto Re-entry system, and full-system pause.
 * @dev Zero OpenZeppelin or external imports. Strictly solvent vault accounting:
 *      `usdt.balanceOf(address(this)) == totalModuleLiabilities()`.
 *      Owner CANNOT withdraw any club reserve, pending payout, upgrade hold, or globalClubPool.
 */
contract CLUB36GlobalClub {
    // =========================================================================
    //                              CUSTOM ERRORS
    // =========================================================================

    error NotOwner();
    error NotPendingOwner();
    error ContractPaused();
    error ContractNotPaused();
    error ReentrantCall();
    error ZeroAddress();
    error NotContract();
    error NotRegistered();
    error InvalidClub();
    error InvalidAmount();
    error InvalidSteps();
    error InvalidReceivedAmount();
    error NotQualified();
    error NothingToClaim();
    error InsufficientGlobalClubPool();
    error SafeTransferFailed();
    error SafeTransferFromFailed();
    error SafeApproveFailed();
    error CannotRescueUSDT();

    // =========================================================================
    //                               CONSTANTS
    // =========================================================================

    uint256 private constant _NOT_ENTERED = 1;
    uint256 private constant _ENTERED = 2;

    uint8 public constant NUM_CLUBS = 8;
    uint8 public constant TIER1_SLOTS = 3;
    uint8 public constant TIER2_SLOTS = 9;
    uint8 public constant TOTAL_MATRIX_SLOTS = 12;
    uint256 public constant MIN_DIRECTS_FOR_CLUB = 3;
    uint256 public constant BASIC_REENTRY_FEE = 36 * 1e18;

    uint8 private constant ACTION_UPGRADE = 1;
    uint8 private constant ACTION_REENTRY = 2;

    uint256 public constant DEFAULT_MAX_CASCADE_STEPS = 6;
    uint256 public constant DEFAULT_MAX_WAIT_SETTLEMENTS = 4;
    uint256 public constant DEFAULT_MAX_REENTRIES_PER_TX = 3;

    // =========================================================================
    //                                 TYPES
    // =========================================================================

    struct ClubConfig {
        string name;
        uint256 entry;
        uint256 total;          // 9 * entry (exact self-funding inflow per completion)
        uint256 upgrade;
        uint256 autoWithdrawal;
        uint256 reEntry;
        uint256 tenPercentDist;
        uint256 minDirects;
        uint256 minTeam;
    }

    struct ClubPosition {
        address owner;
        uint256 parentPosId;
        uint256 grandparentPosId;
        uint256[3] tier1PosIds;
        uint256[9] tier2PosIds;
        uint8 tier1Count;
        uint8 tier2Count;
        bool matrixFilled;
        bool settled;
        bool isReentry;
        bool isUpgrade;
        uint256 createdAt;
        uint256 completedAt;
    }

    struct PendingAction {
        address owner;
        uint8 targetClub;
        uint8 actionType;
        uint256 amount;
    }

    struct ReentryRecord {
        uint256 reentryId;
        uint256 positionId;
        address member;
        address selfSponsor;
        uint256 seniorityNumber;
        uint256 timestamp;
        uint256 amount;
    }

    // =========================================================================
    //                            STATE VARIABLES
    // =========================================================================

    ICLUB36Core public immutable core;
    IERC20Minimal public immutable usdt;

    address public owner;
    address public pendingOwner;
    bool public paused;
    uint256 private _reentrancyStatus;

    /// @notice FIFO cursor into `core.seniorityList` for Star Club ($15) auto-entries.
    uint256 public club1AutoEntryCursor;
    mapping(address => bool) public hasEnteredClub1;

    mapping(uint8 => ClubPosition[]) private _clubPositions;
    mapping(uint8 => mapping(address => uint256[])) private _memberClubPositions;
    mapping(address => mapping(uint8 => uint256)) public memberClubCompletedCount;
    mapping(address => mapping(uint8 => uint256)) public memberClubEarned;

    mapping(uint8 => uint256) public clubReserve;
    mapping(uint8 => uint256) public clubCompletedCount;
    mapping(uint8 => uint256) public clubAutoWithdrawnTotal;
    mapping(uint8 => uint256) public club10PercentTotal;

    mapping(uint8 => uint256[]) private _waitingCompletions;
    mapping(uint8 => uint256) public waitingHead;

    PendingAction[] private _actionQueue;
    uint256 public actionQueueHead;
    uint256 public pendingActionReserve;

    /// @notice Lifetime-held auto-withdrawals (when owner has < 3 directs at completion).
    mapping(address => uint256) public pendingClubWithdrawal;
    uint256 public totalPendingClubWithdrawals;

    /// @notice Lifetime-held upgrade reserves (when owner has not yet met Light Ladder condition).
    mapping(address => mapping(uint8 => uint256)) public pendingUpgradeBalance;
    uint256 public totalPendingUpgradeReserves;

    mapping(address => uint256) public globalClubAutoWithdrawEarned;
    mapping(address => uint256) public globalClub10PercentEarned;

    uint256 public totalClubEntries;
    uint256 public totalClubCompletions;
    uint256 public totalClubAutoWithdrawalsPaid;
    uint256 public totalClub10PercentDistributed;
    uint256 public totalClubMissedToPool;
    uint256 public totalClub1AutoEntries;

    /// @notice Voluntary Basic $36 Auto Re-entry reserve & history.
    mapping(address => uint256) public reentryReserve;
    uint256 public totalBasicReentryReserves;
    uint256 public nextReentryId;
    ReentryRecord[] private _globalReentryHistory;
    mapping(address => uint256[]) private _memberReentryIndices;

    // =========================================================================
    //                                EVENTS
    // =========================================================================

    event OwnershipTransferStarted(address indexed previousOwner, address indexed newOwner);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event Paused(address indexed account);
    event Unpaused(address indexed account);

    event ClubPositionCreated(
        uint8 indexed clubId,
        uint256 indexed posId,
        address indexed owner,
        uint256 parentPosId,
        uint256 grandparentPosId,
        bool isReentry,
        bool isUpgrade
    );
    event Club1AutoEntryTriggered(address indexed member, uint256 indexed posId, uint256 seniorityIndex);
    event ClubMatrixFilled(uint8 indexed clubId, uint256 indexed posId, address indexed owner);
    event ClubMatrixQueuedForFunds(uint8 indexed clubId, uint256 indexed posId, uint256 requiredAmount);
    event ClubMatrixSettled(
        uint8 indexed clubId,
        uint256 indexed posId,
        address indexed owner,
        uint256 upgradeAmount,
        uint256 autoWithdrawal,
        uint256 reEntryAmount,
        uint256 tenPercentDist
    );
    event Club10PercentPaid(
        uint8 indexed clubId,
        uint256 indexed sourcePosId,
        address indexed recipient,
        bool isTier1,
        uint8 slotNumber,
        uint256 amount
    );
    event ClubMissedToGlobalPool(uint8 indexed clubId, uint256 indexed sourcePosId, uint256 amount);
    event ClubAutoWithdrawalPaid(uint8 indexed clubId, uint256 indexed posId, address indexed owner, uint256 amount);
    event ClubAutoWithdrawalHeld(uint8 indexed clubId, uint256 indexed posId, address indexed owner, uint256 amount);
    event PendingClubWithdrawalClaimed(address indexed member, uint256 amount);
    event ClubUpgradeHeld(address indexed owner, uint8 indexed targetClub, uint256 amount);
    event PendingUpgradeClaimed(address indexed owner, uint8 indexed targetClub, uint256 amount, uint256 posId);
    event ClubActionQueued(address indexed owner, uint8 indexed targetClub, uint8 actionType, uint256 amount);
    event ClubActionProcessed(address indexed owner, uint8 indexed targetClub, uint8 actionType, uint256 posId);

    event ReentryReserveFunded(address indexed member, address indexed funder, uint256 amount, uint256 newReserve);
    event BasicAutoReentryTriggered(
        uint256 indexed reentryId,
        address indexed member,
        uint256 indexed newPositionId,
        uint256 newSeniorityNumber,
        uint256 amount,
        uint256 timestamp
    );
    event ForeignTokenRescued(address indexed token, address indexed to, uint256 amount);

    // =========================================================================
    //                               MODIFIERS
    // =========================================================================

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier whenNotPaused() {
        if (paused) revert ContractPaused();
        _;
    }

    modifier whenPaused() {
        if (!paused) revert ContractNotPaused();
        _;
    }

    modifier nonReentrant() {
        if (_reentrancyStatus == _ENTERED) revert ReentrantCall();
        _reentrancyStatus = _ENTERED;
        _;
        _reentrancyStatus = _NOT_ENTERED;
    }

    // =========================================================================
    //                              CONSTRUCTOR
    // =========================================================================

    constructor(address _core) {
        if (_core == address(0)) revert ZeroAddress();
        if (_core.code.length == 0) revert NotContract();

        core = ICLUB36Core(_core);
        address usdtAddr = ICLUB36Core(_core).usdt();
        if (usdtAddr == address(0)) revert ZeroAddress();
        usdt = IERC20Minimal(usdtAddr);

        owner = msg.sender;
        _reentrancyStatus = _NOT_ENTERED;
        nextReentryId = 1;

        emit OwnershipTransferred(address(0), msg.sender);
    }

    // =========================================================================
    //                 PURE 9x-SELF-FUNDING CONFIG & LIGHT LADDER
    // =========================================================================

    // Exact self-funding invariant for EVERY club:
    //   upgrade + autoW + reEntry + tenPct == total == 9 * entry (zero deficit forever!)
    function _getClubNums(uint8 _id)
        internal
        pure
        returns (
            uint256 entry,
            uint256 total,
            uint256 upgrade,
            uint256 autoW,
            uint256 reEntry,
            uint256 tenPct
        )
    {
        if (_id == 1) return (15e18,      135e18,      50e18,      52e18,     15e18,      18e18);
        if (_id == 2) return (50e18,      450e18,     200e18,     140e18,     50e18,      60e18);
        if (_id == 3) return (200e18,   1_800e18,     500e18,     860e18,    200e18,     240e18);
        if (_id == 4) return (500e18,   4_500e18,   2_000e18,   1_400e18,    500e18,     600e18);
        if (_id == 5) return (2_000e18, 18_000e18, 10_000e18,   3_600e18,  2_000e18,   2_400e18);
        if (_id == 6) return (10_000e18, 90_000e18, 30_000e18, 38_000e18, 10_000e18,  12_000e18);
        if (_id == 7) return (30_000e18, 270_000e18, 100_000e18, 104_000e18, 30_000e18, 36_000e18);
        if (_id == 8) return (100_000e18, 900_000e18, 0,      680_000e18, 100_000e18, 120_000e18);
        revert InvalidClub();
    }

    // Light Ladder + achievable team condition (held forever if not yet met; never forfeited).
    function _clubRequirements(uint8 _id) internal pure returns (uint256 minDirects, uint256 minTeam) {
        if (_id == 1) return (0, 0);
        if (_id == 2) return (3, 0);
        if (_id == 3) return (3, 10);
        if (_id == 4) return (5, 25);
        if (_id == 5) return (7, 50);
        if (_id == 6) return (10, 100);
        if (_id == 7) return (12, 200);
        if (_id == 8) return (15, 400);
        revert InvalidClub();
    }

    function _clubName(uint8 _id) internal pure returns (string memory) {
        if (_id == 1) return "Star Club";
        if (_id == 2) return "Super Star Club";
        if (_id == 3) return "Mega Star Club";
        if (_id == 4) return "Royal Star Club";
        if (_id == 5) return "Global Star Club";
        if (_id == 6) return "Galaxy Club";
        if (_id == 7) return "Universe Club";
        if (_id == 8) return "Supreme Star Club";
        revert InvalidClub();
    }

    function _meetsClubCondition(address _member, uint8 _clubId) internal view returns (bool) {
        ICLUB36Core.Member memory m = core.getMember(_member);
        if (!m.isRegistered) return false;
        (uint256 minD, uint256 minT) = _clubRequirements(_clubId);
        return m.directReferralsCount >= minD && m.totalTeamCount >= minT;
    }

    // =========================================================================
    //                  1. GLOBAL CLUB 3x3 AUTO-POOL ENTRY
    // =========================================================================

    function enterClubWithUSDT(uint8 _clubId) external nonReentrant whenNotPaused returns (uint256 posId) {
        (uint256 entryFee,,,,,) = _getClubNums(_clubId);
        if (!_meetsClubCondition(msg.sender, _clubId)) revert NotQualified();
        _pullFromUser(msg.sender, entryFee);
        clubReserve[_clubId] += entryFee;
        posId = _placeInClub(msg.sender, _clubId, false, false);
        _processPendingActions(DEFAULT_MAX_CASCADE_STEPS);
    }

    function enterClubWithBalance(uint8 _clubId) external nonReentrant whenNotPaused returns (uint256 posId) {
        (uint256 entryFee,,,,,) = _getClubNums(_clubId);
        if (!_meetsClubCondition(msg.sender, _clubId)) revert NotQualified();
        _pullFromCoreBalance(msg.sender, entryFee);
        clubReserve[_clubId] += entryFee;
        posId = _placeInClub(msg.sender, _clubId, false, false);
        _processPendingActions(DEFAULT_MAX_CASCADE_STEPS);
    }

    /**
     * @notice Permissionless FIFO Star Club ($15) auto-entry funded exclusively by locked
     *         `core.globalClubPool()`. Scans `core.seniorityList` from `club1AutoEntryCursor`,
     *         skipping wallets that already entered Club 1 manually.
     */
    function processClub1AutoEntries(uint256 _maxEntries, uint256 _maxScan)
        external
        nonReentrant
        whenNotPaused
        returns (uint256 entered)
    {
        if (_maxEntries == 0 || _maxScan == 0) revert InvalidSteps();
        (uint256 entryFee,,,,,) = _getClubNums(1);
        uint256 len = core.seniorityListLength();
        uint256 scanned = 0;

        while (
            club1AutoEntryCursor < len
                && entered < _maxEntries
                && scanned < _maxScan
                && core.globalClubPool() >= entryFee
        ) {
            uint256 curIdx = club1AutoEntryCursor;
            club1AutoEntryCursor = curIdx + 1;
            scanned += 1;

            address candidate = core.seniorityList(curIdx);
            if (hasEnteredClub1[candidate]) {
                continue;
            }

            _pullFromGlobalPool(entryFee);
            clubReserve[1] += entryFee;
            uint256 posId = _placeInClub(candidate, 1, false, false);
            emit Club1AutoEntryTriggered(candidate, posId, curIdx);
            entered += 1;
        }

        if (entered > 0) {
            _processPendingActions(DEFAULT_MAX_CASCADE_STEPS);
        }
    }

    /**
     * @notice Releases lifetime-held auto-withdrawal once the member reaches >= 3 directs.
     */
    function claimPendingClubWithdrawal() external nonReentrant whenNotPaused returns (uint256 amount) {
        address user = msg.sender;
        if (core.getMember(user).directReferralsCount < MIN_DIRECTS_FOR_CLUB) revert NotQualified();
        amount = pendingClubWithdrawal[user];
        if (amount == 0) revert NothingToClaim();

        pendingClubWithdrawal[user] = 0;
        totalPendingClubWithdrawals -= amount;
        totalClubAutoWithdrawalsPaid += amount;
        globalClubAutoWithdrawEarned[user] += amount;

        _approveAndDepositToMember(user, amount);
        emit PendingClubWithdrawalClaimed(user, amount);
    }

    /**
     * @notice Releases a lifetime-held upgrade into `_targetClub` (2..8) once `_member` meets
     *         the Light Ladder condition. Permissionless so the member or any helper can trigger it.
     */
    function claimPendingUpgrade(address _member, uint8 _targetClub)
        external
        nonReentrant
        whenNotPaused
        returns (uint256 posId)
    {
        if (_targetClub < 2 || _targetClub > NUM_CLUBS) revert InvalidClub();
        if (!_meetsClubCondition(_member, _targetClub)) revert NotQualified();
        uint256 amount = pendingUpgradeBalance[_member][_targetClub];
        if (amount == 0) revert NothingToClaim();

        pendingUpgradeBalance[_member][_targetClub] = 0;
        totalPendingUpgradeReserves -= amount;
        clubReserve[_targetClub] += amount;

        posId = _placeInClub(_member, _targetClub, false, true);
        emit PendingUpgradeClaimed(_member, _targetClub, amount, posId);
        _processPendingActions(DEFAULT_MAX_CASCADE_STEPS);
    }

    function processPendingClubActions(uint256 _maxSteps) external nonReentrant whenNotPaused returns (uint256) {
        if (_maxSteps == 0) revert InvalidSteps();
        return _processPendingActions(_maxSteps);
    }

    function processWaitingCompletions(uint8 _clubId, uint256 _maxCount)
        external
        nonReentrant
        whenNotPaused
        returns (uint256 settled)
    {
        _validateClub(_clubId);
        if (_maxCount == 0) revert InvalidSteps();
        settled = _processWaitingCompletions(_clubId, _maxCount);
        _processPendingActions(DEFAULT_MAX_CASCADE_STEPS);
    }

    // =========================================================================
    //                INTERNAL FIFO 3x3 PLACEMENT & SETTLEMENT
    // =========================================================================

    function _placeInClub(
        address _owner,
        uint8 _clubId,
        bool _isReentry,
        bool _isUpgrade
    ) internal returns (uint256 posId) {
        if (_clubId == 1 && !hasEnteredClub1[_owner]) {
            hasEnteredClub1[_owner] = true;
        }

        ClubPosition[] storage arr = _clubPositions[_clubId];
        uint256 idx = arr.length;
        posId = idx + 1;

        uint256 parentPosId;
        uint256 grandparentPosId;
        if (idx >= 1) {
            uint256 pIdx = (idx - 1) / TIER1_SLOTS;
            parentPosId = pIdx + 1;
            if (pIdx >= 1) grandparentPosId = ((pIdx - 1) / TIER1_SLOTS) + 1;
        }

        ClubPosition memory pos;
        pos.owner = _owner;
        pos.parentPosId = parentPosId;
        pos.grandparentPosId = grandparentPosId;
        pos.isReentry = _isReentry;
        pos.isUpgrade = _isUpgrade;
        pos.createdAt = block.timestamp;

        arr.push(pos);
        _memberClubPositions[_clubId][_owner].push(posId);
        totalClubEntries += 1;

        if (_clubId > core.getMember(_owner).currentClub) {
            core.setMemberCurrentClub(_owner, _clubId);
        }

        emit ClubPositionCreated(_clubId, posId, _owner, parentPosId, grandparentPosId, _isReentry, _isUpgrade);

        if (parentPosId != 0) {
            ClubPosition storage parentPos = arr[parentPosId - 1];
            parentPos.tier1PosIds[parentPos.tier1Count] = posId;
            parentPos.tier1Count += 1;
        }

        if (grandparentPosId != 0) {
            uint256 gpIdx = grandparentPosId - 1;
            ClubPosition storage gpPos = arr[gpIdx];
            gpPos.tier2PosIds[gpPos.tier2Count] = posId;
            gpPos.tier2Count += 1;

            if (gpPos.tier1Count == TIER1_SLOTS && gpPos.tier2Count == TIER2_SLOTS && !gpPos.matrixFilled) {
                gpPos.matrixFilled = true;
                gpPos.completedAt = block.timestamp;
                emit ClubMatrixFilled(_clubId, grandparentPosId, gpPos.owner);

                if (!_trySettleMatrix(_clubId, gpIdx)) {
                    _waitingCompletions[_clubId].push(gpIdx);
                    (, uint256 totalAmt,,,,) = _getClubNums(_clubId);
                    emit ClubMatrixQueuedForFunds(_clubId, grandparentPosId, totalAmt);
                }
            }
        }
    }

    function _trySettleMatrix(uint8 _clubId, uint256 _posIdx) internal returns (bool) {
        ClubPosition storage pos = _clubPositions[_clubId][_posIdx];
        if (pos.settled) return true;

        (, uint256 totalAmt, uint256 upgradeAmt, uint256 autoW, uint256 reEntryAmt, uint256 tenPct)
            = _getClubNums(_clubId);

        // Strictly require real club vault backing (under 9*Entry budgets, vault stays >= 5*Entry forever).
        if (clubReserve[_clubId] < totalAmt) {
            return false;
        }

        clubReserve[_clubId] -= totalAmt;
        pos.settled = true;

        uint256 posId = _posIdx + 1;
        address matrixOwner = pos.owner;

        clubCompletedCount[_clubId] += 1;
        totalClubCompletions += 1;
        memberClubCompletedCount[matrixOwner][_clubId] += 1;

        // 1. 10% Distribution across 12 matrix members (unqualified -> locked globalClubPool).
        _distribute10PercentToMatrix(_clubId, posId, pos, tenPct);

        // 2. Auto-Withdrawal (paid if >= 3 directs, else held forever in pendingClubWithdrawal).
        if (core.getMember(matrixOwner).directReferralsCount >= MIN_DIRECTS_FOR_CLUB) {
            _approveAndDepositToMember(matrixOwner, autoW);
            globalClubAutoWithdrawEarned[matrixOwner] += autoW;
            memberClubEarned[matrixOwner][_clubId] += autoW;
            clubAutoWithdrawnTotal[_clubId] += autoW;
            totalClubAutoWithdrawalsPaid += autoW;
            emit ClubAutoWithdrawalPaid(_clubId, posId, matrixOwner, autoW);
        } else {
            pendingClubWithdrawal[matrixOwner] += autoW;
            totalPendingClubWithdrawals += autoW;
            emit ClubAutoWithdrawalHeld(_clubId, posId, matrixOwner, autoW);
        }

        // 3. Automatic Upgrade to next club (or lifetime hold if Light Ladder condition not yet met).
        if (upgradeAmt > 0 && _clubId < NUM_CLUBS) {
            uint8 nextClub = _clubId + 1;
            if (_meetsClubCondition(matrixOwner, nextClub)) {
                _enqueueAction(matrixOwner, nextClub, ACTION_UPGRADE, upgradeAmt);
            } else {
                pendingUpgradeBalance[matrixOwner][nextClub] += upgradeAmt;
                totalPendingUpgradeReserves += upgradeAmt;
                emit ClubUpgradeHeld(matrixOwner, nextClub, upgradeAmt);
            }
        }

        // 4. Automatic Re-entry at the end of the same club's FIFO queue.
        if (reEntryAmt > 0) {
            _enqueueAction(matrixOwner, _clubId, ACTION_REENTRY, reEntryAmt);
        }

        emit ClubMatrixSettled(_clubId, posId, matrixOwner, upgradeAmt, autoW, reEntryAmt, tenPct);
        return true;
    }

    function _enqueueAction(address _owner, uint8 _targetClub, uint8 _type, uint256 _amount) internal {
        pendingActionReserve += _amount;
        _actionQueue.push(PendingAction({
            owner: _owner,
            targetClub: _targetClub,
            actionType: _type,
            amount: _amount
        }));
        emit ClubActionQueued(_owner, _targetClub, _type, _amount);
    }

    function _distribute10PercentToMatrix(
        uint8 _clubId,
        uint256 _sourcePosId,
        ClubPosition storage _pos,
        uint256 _tenPercentTotal
    ) internal {
        ClubPosition[] storage arr = _clubPositions[_clubId];
        uint256 perSlot = _tenPercentTotal / TOTAL_MATRIX_SLOTS;
        uint256 missed = _tenPercentTotal - (perSlot * TOTAL_MATRIX_SLOTS);

        for (uint8 i = 0; i < TIER1_SLOTS; i++) {
            missed += _payMatrixSlot(_clubId, _sourcePosId, arr[_pos.tier1PosIds[i] - 1].owner, true, i + 1, perSlot);
        }
        for (uint8 i = 0; i < TIER2_SLOTS; i++) {
            missed += _payMatrixSlot(_clubId, _sourcePosId, arr[_pos.tier2PosIds[i] - 1].owner, false, i + 1, perSlot);
        }

        if (missed > 0) {
            _approveExact(usdt, address(core), missed);
            core.depositToGlobalClubPool(missed);
            totalClubMissedToPool += missed;
            emit ClubMissedToGlobalPool(_clubId, _sourcePosId, missed);
        }
    }

    function _payMatrixSlot(
        uint8 _clubId,
        uint256 _sourcePosId,
        address _recipient,
        bool _isTier1,
        uint8 _slot,
        uint256 _amount
    ) internal returns (uint256) {
        if (core.getMember(_recipient).directReferralsCount < MIN_DIRECTS_FOR_CLUB) {
            return _amount;
        }
        _approveAndDepositToMember(_recipient, _amount);
        globalClub10PercentEarned[_recipient] += _amount;
        memberClubEarned[_recipient][_clubId] += _amount;
        club10PercentTotal[_clubId] += _amount;
        totalClub10PercentDistributed += _amount;
        emit Club10PercentPaid(_clubId, _sourcePosId, _recipient, _isTier1, _slot, _amount);
        return 0;
    }

    function _processPendingActions(uint256 _maxSteps) internal returns (uint256 processed) {
        uint256 head = actionQueueHead;
        while (head < _actionQueue.length && processed < _maxSteps) {
            PendingAction memory act = _actionQueue[head];
            head += 1;
            actionQueueHead = head;
            pendingActionReserve -= act.amount;
            clubReserve[act.targetClub] += act.amount;

            uint256 posId = _placeInClub(
                act.owner,
                act.targetClub,
                act.actionType == ACTION_REENTRY,
                act.actionType == ACTION_UPGRADE
            );
            emit ClubActionProcessed(act.owner, act.targetClub, act.actionType, posId);
            processed += 1;
        }
    }

    function _processWaitingCompletions(uint8 _clubId, uint256 _maxCount) internal returns (uint256 settled) {
        uint256[] storage q = _waitingCompletions[_clubId];
        uint256 head = waitingHead[_clubId];
        while (head < q.length && settled < _maxCount) {
            if (!_trySettleMatrix(_clubId, q[head])) break;
            head += 1;
            waitingHead[_clubId] = head;
            settled += 1;
        }
    }

    // =========================================================================
    //                2. VOLUNTARY BASIC $36 AUTO RE-ENTRY SYSTEM
    // =========================================================================

    function fundReentryReserve(uint256 _amount) external nonReentrant whenNotPaused returns (uint256) {
        return _fundReentryFromUSDT(msg.sender, _amount);
    }

    function fundReentryReserveFor(address _member, uint256 _amount)
        external
        nonReentrant
        whenNotPaused
        returns (uint256)
    {
        return _fundReentryFromUSDT(_member, _amount);
    }

    function fundReentryFromBalance(uint256 _amount) external nonReentrant whenNotPaused returns (uint256) {
        _requireRegistered(msg.sender);
        if (_amount == 0) revert InvalidAmount();
        _pullFromCoreBalance(msg.sender, _amount);
        return _creditReentryAndRun(msg.sender, msg.sender, _amount);
    }

    function triggerAutoReentry(address _member, uint256 _maxCount)
        external
        nonReentrant
        whenNotPaused
        returns (uint256)
    {
        if (_maxCount == 0) revert InvalidSteps();
        _requireRegistered(_member);
        return _executePendingBasicReentries(_member, _maxCount);
    }

    function _fundReentryFromUSDT(address _member, uint256 _amount) internal returns (uint256) {
        _requireRegistered(_member);
        if (_amount == 0) revert InvalidAmount();
        _pullFromUser(msg.sender, _amount);
        return _creditReentryAndRun(_member, msg.sender, _amount);
    }

    function _creditReentryAndRun(address _member, address _funder, uint256 _amount) internal returns (uint256) {
        reentryReserve[_member] += _amount;
        totalBasicReentryReserves += _amount;
        emit ReentryReserveFunded(_member, _funder, _amount, reentryReserve[_member]);
        return _executePendingBasicReentries(_member, DEFAULT_MAX_REENTRIES_PER_TX);
    }

    function _executePendingBasicReentries(address _member, uint256 _maxCount) internal returns (uint256 executed) {
        while (reentryReserve[_member] >= BASIC_REENTRY_FEE && executed < _maxCount) {
            reentryReserve[_member] -= BASIC_REENTRY_FEE;
            totalBasicReentryReserves -= BASIC_REENTRY_FEE;

            _approveExact(usdt, address(core), BASIC_REENTRY_FEE);
            (uint256 newPosId, uint256 newSeniority) = core.executeAutoReentry(_member, _member);

            uint256 reentryId = nextReentryId++;
            _memberReentryIndices[_member].push(_globalReentryHistory.length);
            _globalReentryHistory.push(ReentryRecord({
                reentryId: reentryId,
                positionId: newPosId,
                member: _member,
                selfSponsor: _member,
                seniorityNumber: newSeniority,
                timestamp: block.timestamp,
                amount: BASIC_REENTRY_FEE
            }));

            emit BasicAutoReentryTriggered(reentryId, _member, newPosId, newSeniority, BASIC_REENTRY_FEE, block.timestamp);
            executed += 1;
        }
    }

    // =========================================================================
    //                     3. LEAN GETTERS (FOR DASHBOARD)
    // =========================================================================

    function getClubConfig(uint8 _clubId) external pure returns (ClubConfig memory cfg) {
        (cfg.entry, cfg.total, cfg.upgrade, cfg.autoWithdrawal, cfg.reEntry, cfg.tenPercentDist)
            = _getClubNums(_clubId);
        (cfg.minDirects, cfg.minTeam) = _clubRequirements(_clubId);
        cfg.name = _clubName(_clubId);
    }

    function meetsClubCondition(address _member, uint8 _clubId) external view returns (bool) {
        _validateClub(_clubId);
        return _meetsClubCondition(_member, _clubId);
    }

    function getClubPositionRaw(uint8 _clubId, uint256 _posId) external view returns (ClubPosition memory) {
        _validateClub(_clubId);
        if (_posId == 0 || _posId > _clubPositions[_clubId].length) revert InvalidAmount();
        return _clubPositions[_clubId][_posId - 1];
    }

    function getClubLength(uint8 _clubId) external view returns (uint256) {
        _validateClub(_clubId);
        return _clubPositions[_clubId].length;
    }

    function getMemberClubPositions(address _member, uint8 _clubId) external view returns (uint256[] memory) {
        _validateClub(_clubId);
        return _memberClubPositions[_clubId][_member];
    }

    function getWaitingCompletionCount(uint8 _clubId) public view returns (uint256) {
        _validateClub(_clubId);
        return _waitingCompletions[_clubId].length - waitingHead[_clubId];
    }

    function pendingActionQueueLength() public view returns (uint256) {
        return _actionQueue.length - actionQueueHead;
    }

    function totalBasicReentries() external view returns (uint256) {
        return _globalReentryHistory.length;
    }

    function getMemberReentryCount(address _member) external view returns (uint256) {
        return _memberReentryIndices[_member].length;
    }

    function getMemberReentryHistory(address _member) external view returns (ReentryRecord[] memory history) {
        uint256[] storage idxs = _memberReentryIndices[_member];
        uint256 len = idxs.length;
        history = new ReentryRecord[](len);
        for (uint256 i = 0; i < len; i++) history[i] = _globalReentryHistory[idxs[i]];
    }

    function getGlobalReentryHistorySlice(uint256 _offset, uint256 _limit)
        external
        view
        returns (ReentryRecord[] memory slice)
    {
        uint256 len = _globalReentryHistory.length;
        if (_offset >= len || _limit == 0) return new ReentryRecord[](0);
        uint256 end = _offset + _limit;
        if (end > len) end = len;
        slice = new ReentryRecord[](end - _offset);
        for (uint256 i = _offset; i < end; i++) slice[i - _offset] = _globalReentryHistory[i];
    }

    function totalClubVaultReserves() public view returns (uint256 sum) {
        for (uint8 c = 1; c <= NUM_CLUBS; c++) sum += clubReserve[c];
    }

    function totalModuleLiabilities() public view returns (uint256) {
        return totalClubVaultReserves()
            + pendingActionReserve
            + totalPendingClubWithdrawals
            + totalPendingUpgradeReserves
            + totalBasicReentryReserves;
    }

    // =========================================================================
    //                           ADMIN CONTROLS
    // =========================================================================

    function pause() external onlyOwner whenNotPaused {
        paused = true;
        emit Paused(msg.sender);
    }

    function unpause() external onlyOwner whenPaused {
        paused = false;
        emit Unpaused(msg.sender);
    }

    function transferOwnership(address _newOwner) external onlyOwner {
        if (_newOwner == address(0)) revert ZeroAddress();
        pendingOwner = _newOwner;
        emit OwnershipTransferStarted(owner, _newOwner);
    }

    function acceptOwnership() external {
        if (msg.sender != pendingOwner) revert NotPendingOwner();
        address prev = owner;
        owner = pendingOwner;
        pendingOwner = address(0);
        emit OwnershipTransferred(prev, owner);
    }

    function rescueForeignToken(address _token, address _to, uint256 _amount) external onlyOwner nonReentrant {
        if (_token == address(usdt)) revert CannotRescueUSDT();
        if (_token == address(0) || _to == address(0)) revert ZeroAddress();
        _safeTransfer(IERC20Minimal(_token), _to, _amount);
        emit ForeignTokenRescued(_token, _to, _amount);
    }

    // =========================================================================
    //                   INTERNAL VALIDATION & SAFE ERC-20
    // =========================================================================

    function _validateClub(uint8 _clubId) internal pure {
        if (_clubId < 1 || _clubId > NUM_CLUBS) revert InvalidClub();
    }

    function _requireRegistered(address _member) internal view {
        if (!core.getMember(_member).isRegistered) revert NotRegistered();
    }

    function _pullFromUser(address _from, uint256 _amount) internal {
        uint256 balBefore = usdt.balanceOf(address(this));
        _safeTransferFrom(usdt, _from, address(this), _amount);
        if (usdt.balanceOf(address(this)) - balBefore != _amount) revert InvalidReceivedAmount();
    }

    function _pullFromCoreBalance(address _member, uint256 _amount) internal {
        uint256 balBefore = usdt.balanceOf(address(this));
        core.debitBalanceToModule(_member, _amount);
        if (usdt.balanceOf(address(this)) - balBefore != _amount) revert InvalidReceivedAmount();
    }

    function _pullFromGlobalPool(uint256 _amount) internal {
        if (core.globalClubPool() < _amount) revert InsufficientGlobalClubPool();
        uint256 balBefore = usdt.balanceOf(address(this));
        core.releaseGlobalClubPool(address(this), _amount);
        if (usdt.balanceOf(address(this)) - balBefore != _amount) revert InvalidReceivedAmount();
    }

    function _approveAndDepositToMember(address _member, uint256 _amount) internal {
        if (_amount == 0) return;
        _approveExact(usdt, address(core), _amount);
        core.depositAndCreditMember(_member, _amount);
    }

    function _approveExact(IERC20Minimal _token, address _spender, uint256 _value) internal {
        if (_token.allowance(address(this), _spender) != 0) {
            (bool rOk, bytes memory rData) = address(_token).call(abi.encodeWithSelector(_token.approve.selector, _spender, 0));
            if (!(rOk && (rData.length == 0 || abi.decode(rData, (bool))))) revert SafeApproveFailed();
        }
        (bool success, bytes memory data) = address(_token).call(abi.encodeWithSelector(_token.approve.selector, _spender, _value));
        if (!(success && (data.length == 0 || abi.decode(data, (bool))))) revert SafeApproveFailed();
    }

    function _safeTransfer(IERC20Minimal _token, address _to, uint256 _value) internal {
        if (address(_token).code.length == 0) revert NotContract();
        (bool success, bytes memory data) = address(_token).call(abi.encodeWithSelector(_token.transfer.selector, _to, _value));
        if (!(success && (data.length == 0 || abi.decode(data, (bool))))) revert SafeTransferFailed();
    }

    function _safeTransferFrom(IERC20Minimal _token, address _from, address _to, uint256 _value) internal {
        if (address(_token).code.length == 0) revert NotContract();
        (bool success, bytes memory data) = address(_token).call(abi.encodeWithSelector(_token.transferFrom.selector, _from, _to, _value));
        if (!(success && (data.length == 0 || abi.decode(data, (bool))))) revert SafeTransferFromFailed();
    }
}
