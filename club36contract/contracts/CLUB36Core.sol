// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IERC20
 * @notice Minimal ERC-20 / BEP-20 interface with zero external dependencies.
 */
interface IERC20 {
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
    function allowance(address owner, address spender) external view returns (uint256);
    function transfer(address to, uint256 value) external returns (bool);
    function approve(address spender, uint256 value) external returns (bool);
    function transferFrom(address from, address to, uint256 value) external returns (bool);
}

/**
 * @title CLUB36Core (Part 1)
 * @notice Core registration, seniority single-leg matrix, 15-tier unilevel distribution,
 *         5-level rank achiever pool, global club pool accounting, and withdrawals for CLUB36
 *         on BNB Smart Chain (BEP-20 USDT, 18 decimals).
 * @dev Designed for Part 2 (8 Global Club 3x3 matrices & Auto Re-entry) to either inherit
 *      directly from CLUB36Core or connect externally via `setGlobalClubModule`.
 *
 * Per-registration $36 USDT (36 * 1e18) breakdown:
 *   - Tier-1 (Direct Sponsor):                  $17.00
 *   - Tier-2 to Tier-15 (Unilevel):              $8.00
 *       T2=$2.00, T3=$1.50, T4=$1.00,
 *       T5-T7=$0.50 each, T8-T15=$0.25 each
 *   - 20-Level Single-Leg Matrix:                $4.00 ($0.20 x 10 uplines + $0.20 x 10 downlines)
 *       Requires directReferralsCount >= 3;
 *       10% income sharing rule splits $0.02 -> 50% to 10 SL uplines ($0.001 each)
 *                                              + 50% to 10 SL downlines ($0.001 each).
 *       All missing/unqualified unilevel & Single-Leg shares route directly to locked `globalClubPool`
 *       (no owner withdrawal).
 *   - 5-Level Rank Achiever Pool:                $2.00 ($0.40 per rank, Ranks 1..5)
 *       Empty ranks route to locked `poolReserve` (rollable only to active rank pools or `globalClubPool`).
 *   - Global Club Pool (for Part 2):             $5.00
 *   Total: 17 + 8 + 4 + 2 + 5 = $36.00 (100% accounted for down to 1 wei).
 */
contract CLUB36Core {
    // =========================================================================
    //                              CUSTOM ERRORS
    // =========================================================================

    error NotOwner();
    error NotPendingOwner();
    error NotClubModule();
    error ContractPaused();
    error ContractNotPaused();
    error ReentrantCall();
    error ZeroAddress();
    error NotContract();
    error AlreadyRegistered();
    error NotRegistered();
    error InvalidSponsor();
    error InvalidReceivedAmount();
    error NothingToWithdraw();
    error NoPendingRankRewards();
    error InvalidAmount();
    error InvalidRank();
    error InvalidTier();
    error InvalidClub();
    error NoAchieversInRank();
    error InsufficientBalance();
    error InsufficientGlobalClubPool();
    error InvalidSteps();
    error NoPendingPropagation();
    error CannotRescueUSDT();
    error SafeTransferFailed();
    error SafeTransferFromFailed();

    // =========================================================================
    //                               CONSTANTS
    // =========================================================================

    uint256 private constant _NOT_ENTERED = 1;
    uint256 private constant _ENTERED = 2;

    uint256 private constant BPS_DENOMINATOR = 10_000;
    uint256 private constant ACC_PRECISION = 1e18;

    /// @notice Exact registration fee: 36 USDT (18 decimals on BSC).
    uint256 public constant REGISTRATION_FEE = 36 * 1e18;

    /// @notice Tier-1 direct sponsor bonus: $17.00 USDT.
    uint256 public constant TIER1_BONUS = 17 * 1e18;

    /// @notice Total Tier-2 to Tier-15 bonus pool: $8.00 USDT.
    uint256 public constant TIER2_TO_15_TOTAL = 8 * 1e18;

    /// @notice Single-leg matrix total pool: $4.00 USDT ($0.20 x 20 slots).
    uint256 public constant SINGLE_LEG_POOL = 4 * 1e18;
    uint256 public constant SINGLE_LEG_UNIT = 2e17; // $0.20 USDT
    uint256 public constant SINGLE_LEG_SIDE_COUNT = 10;
    uint256 public constant SINGLE_LEG_MIN_DIRECTS = 3;

    /// @notice 10% income sharing deduction on eligible single-leg income (1000 bps).
    uint256 public constant INCOME_SHARING_BPS = 1_000;

    /// @notice 5-Level Rank Achiever Pool: $2.00 total ($0.40 per rank).
    uint256 public constant RANK_POOL_TOTAL = 2 * 1e18;
    uint256 public constant RANK_POOL_PER_LEVEL = 4e17; // $0.40 USDT
    uint8 public constant MAX_RANK = 5;

    /// @notice Global Club Pool allocation per registration: $5.00 USDT.
    uint256 public constant GLOBAL_CLUB_POOL_SHARE = 5 * 1e18;

    /// @notice Rank qualification thresholds (Ranks 1..5).
    uint256 public constant RANK1_DIRECTS = 10;
    uint256 public constant RANK1_TEAM = 81;

    uint256 public constant RANK2_DIRECTS = 20;
    uint256 public constant RANK2_TEAM = 243;

    uint256 public constant RANK3_DIRECTS = 30;
    uint256 public constant RANK3_TEAM = 729;

    uint256 public constant RANK4_DIRECTS = 40;
    uint256 public constant RANK4_TEAM = 2187;

    uint256 public constant RANK5_DIRECTS = 50;
    uint256 public constant RANK5_TEAM = 6561;

    uint256 public constant REQUIRED_DIFFERENT_LEGS = 2;

    /// @notice Gas-safety caps for upward tree propagation inside `register()`.
    ///         Any remaining propagation past these caps is queued and can be flushed
    ///         permissionlessly via `propagatePendingTeam` / `continueRankPropagation`.
    uint256 public constant MAX_TEAM_PROPAGATION_DEPTH = 100;
    uint256 public constant MAX_RANK_PROPAGATION_DEPTH = 32;

    // =========================================================================
    //                                 TYPES
    // =========================================================================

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

    struct PositionRecord {
        uint256 positionId;
        address owner;
        address sponsor;
        uint256 seniorityNumber;
        uint256 registrationTime;
        bool isReentry;
    }

    // =========================================================================
    //                            STATE VARIABLES
    // =========================================================================

    /// @notice BEP-20 USDT token contract (18 decimals).
    IERC20 public immutable usdt;

    /// @notice Genesis root member address (Member #1, Seniority #1).
    address public immutable rootAccount;

    /// @notice Contract owner & pending owner for safe two-step ownership transfer.
    address public owner;
    address public pendingOwner;

    /// @notice Emergency pause flag.
    bool public paused;

    /// @notice Custom reentrancy lock status.
    uint256 private _reentrancyStatus;

    /// @notice Optional external Part 2 Global Club module authorized to interact with pool/balances.
    address public globalClubModule;

    /// @notice Sequential counters (1-indexed).
    uint256 public nextMemberId;
    uint256 public nextSeniorityNumber;
    uint256 public totalMembers;
    uint256 public totalPositions;

    /// @notice Global ordered list of registered wallets (0-indexed; index = seniorityNumber - 1).
    address[] public seniorityList;

    /// @notice Primary member records & position history (including Basic Auto Re-entries).
    mapping(address => Member) public members;
    mapping(uint256 => address) public memberIdToAddress;
    mapping(uint256 => PositionRecord) public positionRecords;
    mapping(address => uint256[]) private _memberPositions;
    mapping(address => address[]) public directReferrals;

    /// @notice Internal withdrawable balances & income breakdown.
    mapping(address => uint256) public claimableBalance;
    mapping(address => uint256) public totalEarned;
    mapping(address => uint256) public totalWithdrawn;
    mapping(address => uint256) public directIncomeEarned;
    mapping(address => uint256) public levelIncomeEarned;
    mapping(address => uint256) public singleLegIncomeEarned;
    mapping(address => uint256) public incomeSharingEarned;
    mapping(address => uint256) public rankIncomeEarned;

    /// @notice Global accounting buckets (for strict solvency tracking).
    uint256 public totalClaimableBalances;
    uint256 public globalTotalWithdrawn;
    uint256 public poolReserve;
    uint256 public globalClubPool;
    uint256 public totalCommunityPoolRouted;
    uint256 public totalRankPoolPendingLiability;

    /// @notice Direct-leg rank tracking:
    ///         legRankCount[ancestor][directLeg][rank] = count of members in `directLeg` who achieved >= `rank`.
    ///         qualifiedLegsCount[ancestor][rank] = number of distinct direct legs with >= 1 member of >= `rank`.
    mapping(address => mapping(address => mapping(uint8 => uint256))) public legRankCount;
    mapping(address => mapping(uint8 => uint256)) public qualifiedLegsCount;

    /// @notice Queued upward propagation state for arbitrarily deep sponsor trees.
    mapping(address => uint256) public pendingTeamPropagation;
    mapping(address => mapping(uint8 => bool)) public rankPropPending;
    mapping(address => mapping(uint8 => address)) public rankPropNextChild;

    /// @notice 5-Level Rank Achiever Pool accumulator (Ranks 1..5).
    ///         Uses scaled accumulator + remainder tracking so O(1) distribution never loses wei.
    mapping(uint8 => uint256) public rankAchieverCount;
    mapping(uint8 => address[]) private _rankAchievers;
    mapping(uint8 => uint256) public accRewardPerAchiever;
    mapping(uint8 => uint256) public rankPoolRemainder;
    mapping(uint8 => uint256) public rankPoolTotalAllocated;
    mapping(address => mapping(uint8 => bool)) public hasAchievedRank;
    mapping(address => mapping(uint8 => uint256)) public userRankRewardDebt;

    // =========================================================================
    //                                EVENTS
    // =========================================================================

    event OwnershipTransferStarted(address indexed previousOwner, address indexed newOwner);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event Paused(address indexed account);
    event Unpaused(address indexed account);
    event GlobalClubModuleUpdated(address indexed previousModule, address indexed newModule);

    event MemberRegistered(
        address indexed member,
        address indexed sponsor,
        uint256 indexed memberId,
        uint256 seniorityNumber,
        uint256 timestamp
    );
    event AutoReentryExecuted(
        address indexed member,
        address indexed sponsor,
        uint256 indexed positionId,
        uint256 seniorityNumber,
        uint256 timestamp
    );
    event DirectBonusPaid(address indexed sponsor, address indexed fromMember, uint256 amount);
    event LevelBonusPaid(address indexed upline, address indexed fromMember, uint8 tier, uint256 amount);
    event SingleLegPaid(
        address indexed recipient,
        address indexed fromMember,
        bool isUpline,
        uint8 level,
        uint256 grossAmount,
        uint256 netAmount,
        uint256 sharedAmount
    );
    event IncomeSharingPaid(
        address indexed recipient,
        address indexed sourceEarner,
        bool isUpline,
        uint8 level,
        uint256 amount
    );
    event RankPromoted(address indexed member, uint8 oldRank, uint8 newRank);
    event RankPoolDistributed(uint8 indexed rank, uint256 amount, uint256 achieverCount, bool sentToReserve);
    event RankRewardsClaimed(address indexed member, uint256 amount);
    event GlobalClubPoolFunded(address indexed fromMember, uint256 amount, uint256 newPoolTotal);
    event CommunityPoolRouted(uint8 indexed reasonCode, uint256 amount, address indexed refMember);
    event Withdrawn(address indexed member, uint256 amount);

    event PoolRolledOver(uint8 indexed fromPool, uint8 indexed toPool, uint8 rank, uint256 amount);
    event PendingTeamPropagated(address indexed startNode, uint256 count, uint256 stepsUsed, bool completed);
    event RankPropagationContinued(address indexed member, uint8 indexed rank, uint256 stepsUsed, bool completed);
    event ForeignTokenRescued(address indexed token, address indexed to, uint256 amount);

    // Reason codes for UnclaimedRouted:
    //   1 = missing unilevel upline (Tiers 2..15)
    //   2 = missing or unqualified Single-Leg / income sharing slot
    // Pool IDs for PoolRolledOver:
    //   1 = unclaimedPool, 2 = poolReserve, 3 = globalClubPool, 4 = rankPool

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

    modifier onlyAuthorizedClub() {
        if (msg.sender != globalClubModule || globalClubModule == address(0)) {
            revert NotClubModule();
        }
        _;
    }

    // =========================================================================
    //                              CONSTRUCTOR
    // =========================================================================

    /**
     * @param _usdtToken Address of BEP-20 USDT (18 decimals) on BNB Smart Chain.
     * @param _rootAccount Address of Member #1 (Seniority #1) acting as genesis sponsor.
     */
    constructor(address _usdtToken, address _rootAccount) {
        if (_usdtToken == address(0) || _rootAccount == address(0)) revert ZeroAddress();
        if (_usdtToken.code.length == 0) revert NotContract();

        usdt = IERC20(_usdtToken);
        rootAccount = _rootAccount;
        owner = msg.sender;
        _reentrancyStatus = _NOT_ENTERED;

        emit OwnershipTransferred(address(0), msg.sender);

        // Register genesis root account as Member #1, Seniority #1.
        members[_rootAccount] = Member({
            memberId: 1,
            sponsor: address(0),
            wallet: _rootAccount,
            registrationTime: block.timestamp,
            isRegistered: true,
            directReferralsCount: 0,
            totalTeamCount: 0,
            rank: 0,
            currentClub: 0,
            seniorityNumber: 1
        });
        memberIdToAddress[1] = _rootAccount;
        positionRecords[1] = PositionRecord({
            positionId: 1,
            owner: _rootAccount,
            sponsor: address(0),
            seniorityNumber: 1,
            registrationTime: block.timestamp,
            isReentry: false
        });
        _memberPositions[_rootAccount].push(1);
        seniorityList.push(_rootAccount);

        nextMemberId = 2;
        nextSeniorityNumber = 2;
        totalMembers = 1;
        totalPositions = 1;

        emit MemberRegistered(_rootAccount, address(0), 1, 1, block.timestamp);
    }

    // =========================================================================
    //                        1. REGISTRATION & SENIORITY
    // =========================================================================

    /**
     * @notice Registers the caller into CLUB36 with an exact 36 USDT payment.
     * @param _sponsor Registered sponsor wallet address.
     */
    function register(address _sponsor) external virtual nonReentrant whenNotPaused {
        address user = msg.sender;
        if (members[user].isRegistered) revert AlreadyRegistered();
        if (_sponsor == address(0) || _sponsor == user || !members[_sponsor].isRegistered) {
            revert InvalidSponsor();
        }

        // Pull exact 36 USDT and verify received delta against fee-on-transfer tokens.
        uint256 balBefore = usdt.balanceOf(address(this));
        _safeTransferFrom(usdt, user, address(this), REGISTRATION_FEE);
        if (usdt.balanceOf(address(this)) - balBefore != REGISTRATION_FEE) {
            revert InvalidReceivedAmount();
        }

        // Assign sequential ID and global seniority position.
        uint256 newMemberId = nextMemberId;
        uint256 newSeniorityNumber = nextSeniorityNumber;
        nextMemberId = newMemberId + 1;
        nextSeniorityNumber = newSeniorityNumber + 1;
        totalMembers += 1;
        totalPositions += 1;

        members[user] = Member({
            memberId: newMemberId,
            sponsor: _sponsor,
            wallet: user,
            registrationTime: block.timestamp,
            isRegistered: true,
            directReferralsCount: 0,
            totalTeamCount: 0,
            rank: 0,
            currentClub: 0,
            seniorityNumber: newSeniorityNumber
        });
        memberIdToAddress[newMemberId] = user;
        positionRecords[newMemberId] = PositionRecord({
            positionId: newMemberId,
            owner: user,
            sponsor: _sponsor,
            seniorityNumber: newSeniorityNumber,
            registrationTime: block.timestamp,
            isReentry: false
        });
        _memberPositions[user].push(newMemberId);
        seniorityList.push(user);

        uint256 idx = seniorityList.length - 1; // equals newSeniorityNumber - 1

        // Update direct referrals and propagate totalTeamCount upward (gas-bounded).
        members[_sponsor].directReferralsCount += 1;
        directReferrals[_sponsor].push(user);
        _propagateTeamCountUpward(_sponsor, 1, MAX_TEAM_PROPAGATION_DEPTH);

        emit MemberRegistered(user, _sponsor, newMemberId, newSeniorityNumber, block.timestamp);

        _distributeRegistrationFee(user, _sponsor, idx);

        // Extension hook for Part 2 inheritance.
        _onMemberRegistered(user, _sponsor, idx);
    }

    function _distributeRegistrationFee(address _user, address _tier1Sponsor, uint256 _idx) internal {
        // 2a. Tier-1 Direct Sponsor ($17.00)
        _creditBalance(_tier1Sponsor, TIER1_BONUS);
        directIncomeEarned[_tier1Sponsor] += TIER1_BONUS;
        emit DirectBonusPaid(_tier1Sponsor, _user, TIER1_BONUS);

        // 2b. Tier-2 to Tier-15 Unilevel ($8.00 total)
        _distributeUnilevelTiers2To15(_user, _tier1Sponsor);

        // 2c. 20-Level Single-Leg Matrix ($4.00 total) + 10% Member Income Sharing Rule
        _distributeSingleLegMatrix(_user, _idx);

        // 2d. 5-Level Rank Achiever Pool ($2.00 total = $0.40 per rank)
        _distributeRankAchieverPool();

        // 2e. Global Club Pool ($5.00 total)
        globalClubPool += GLOBAL_CLUB_POOL_SHARE;
        emit GlobalClubPoolFunded(_user, GLOBAL_CLUB_POOL_SHARE, globalClubPool);
    }

    // =========================================================================
    //                        2. INTERNAL DISTRIBUTIONS
    // =========================================================================

    function _tierBonus(uint8 _tier) internal pure returns (uint256) {
        if (_tier == 1) return TIER1_BONUS; // $17.00
        if (_tier == 2) return 200e16;      // $2.00
        if (_tier == 3) return 150e16;      // $1.50
        if (_tier == 4) return 100e16;      // $1.00
        if (_tier <= 7) return 50e16;       // $0.50 (Tiers 5, 6, 7)
        if (_tier <= 15) return 25e16;      // $0.25 (Tiers 8..15)
        revert InvalidTier();
    }

    function _distributeUnilevelTiers2To15(address _newMember, address _directSponsor) internal {
        address current = members[_directSponsor].sponsor;
        uint256 missingAmount = 0;

        for (uint8 tier = 2; tier <= 15; tier++) {
            uint256 bonus = _tierBonus(tier);
            if (current == address(0)) {
                missingAmount += bonus;
            } else {
                _creditBalance(current, bonus);
                levelIncomeEarned[current] += bonus;
                emit LevelBonusPaid(current, _newMember, tier, bonus);
                current = members[current].sponsor;
            }
        }

        if (missingAmount > 0) {
            globalClubPool += missingAmount;
            totalCommunityPoolRouted += missingAmount;
            emit CommunityPoolRouted(1, missingAmount, _newMember);
        }
    }

    function _distributeSingleLegMatrix(address _newMember, uint256 _idx) internal {
        uint256 listLen = seniorityList.length;
        uint256 missedAccum = 0;

        // 10 Uplines: idx - 1 to idx - 10
        for (uint256 step = 1; step <= SINGLE_LEG_SIDE_COUNT; step++) {
            if (_idx < step) {
                missedAccum += SINGLE_LEG_UNIT;
            } else {
                uint256 eIdx = _idx - step;
                missedAccum += _processSingleLegSlot(
                    seniorityList[eIdx],
                    eIdx,
                    _newMember,
                    true,
                    uint8(step)
                );
            }
        }

        // 10 Downlines: idx + 1 to idx + 10
        for (uint256 step = 1; step <= SINGLE_LEG_SIDE_COUNT; step++) {
            uint256 dIdx = _idx + step;
            if (dIdx >= listLen) {
                missedAccum += SINGLE_LEG_UNIT;
            } else {
                missedAccum += _processSingleLegSlot(
                    seniorityList[dIdx],
                    dIdx,
                    _newMember,
                    false,
                    uint8(step)
                );
            }
        }

        if (missedAccum > 0) {
            globalClubPool += missedAccum;
            totalCommunityPoolRouted += missedAccum;
            emit CommunityPoolRouted(2, missedAccum, _newMember);
        }
    }

    /**
     * @dev Processes a single $0.20 Single-Leg slot.
     *      Returns any portion that must be routed to locked `globalClubPool`.
     */
    function _processSingleLegSlot(
        address _recipient,
        uint256 _earnerIdx,
        address _fromMember,
        bool _isUpline,
        uint8 _level
    ) internal returns (uint256 unclaimedShare) {
        if (members[_recipient].directReferralsCount < SINGLE_LEG_MIN_DIRECTS) {
            return SINGLE_LEG_UNIT;
        }

        uint256 deduction = (SINGLE_LEG_UNIT * INCOME_SHARING_BPS) / BPS_DENOMINATOR; // $0.02
        uint256 netAmount = SINGLE_LEG_UNIT - deduction; // $0.18

        _creditBalance(_recipient, netAmount);
        singleLegIncomeEarned[_recipient] += netAmount;

        emit SingleLegPaid(_recipient, _fromMember, _isUpline, _level, SINGLE_LEG_UNIT, netAmount, deduction);

        // Apply 10% Member Income Sharing Rule (50% to 10 SL uplines, 50% to 10 SL downlines).
        unclaimedShare = _distributeIncomeSharing(_recipient, _earnerIdx, deduction);
    }

    /**
     * @dev Distributes the 10% deduction equally among the earner's 10 Single-Leg uplines (50%)
     *      and 10 Single-Leg downlines (50%). Missing or unqualified recipients route to unclaimedPool.
     *      Does NOT recursively apply the 10% rule.
     */
    function _distributeIncomeSharing(address _earner, uint256 _earnerIdx, uint256 _deduction)
        internal
        returns (uint256 unclaimedShare)
    {
        uint256 half = _deduction / 2;
        uint256 uplineEach = half / SINGLE_LEG_SIDE_COUNT;                   // $0.001
        uint256 downlineEach = (_deduction - half) / SINGLE_LEG_SIDE_COUNT;  // $0.001

        // Preserve any sub-wei remainder (0 for $0.20 at 18 decimals).
        unclaimedShare = _deduction
            - (uplineEach * SINGLE_LEG_SIDE_COUNT)
            - (downlineEach * SINGLE_LEG_SIDE_COUNT);

        uint256 listLen = seniorityList.length;

        // 50% across 10 Single-Leg uplines of `_earner`
        for (uint256 step = 1; step <= SINGLE_LEG_SIDE_COUNT; step++) {
            if (_earnerIdx < step) {
                unclaimedShare += uplineEach;
            } else {
                unclaimedShare += _paySharingSlot(seniorityList[_earnerIdx - step], _earner, true, uint8(step), uplineEach);
            }
        }

        // 50% across 10 Single-Leg downlines of `_earner`
        for (uint256 step = 1; step <= SINGLE_LEG_SIDE_COUNT; step++) {
            uint256 dIdx = _earnerIdx + step;
            if (dIdx >= listLen) {
                unclaimedShare += downlineEach;
            } else {
                unclaimedShare += _paySharingSlot(seniorityList[dIdx], _earner, false, uint8(step), downlineEach);
            }
        }
    }

    function _paySharingSlot(
        address _recipient,
        address _sourceEarner,
        bool _isUpline,
        uint8 _level,
        uint256 _amount
    ) internal returns (uint256 unclaimed) {
        if (members[_recipient].directReferralsCount >= SINGLE_LEG_MIN_DIRECTS) {
            _creditBalance(_recipient, _amount);
            incomeSharingEarned[_recipient] += _amount;
            emit IncomeSharingPaid(_recipient, _sourceEarner, _isUpline, _level, _amount);
            return 0;
        }
        return _amount;
    }

    /**
     * @dev O(1)-per-rank distribution of the $2.00 Rank Achiever Pool ($0.40 per rank).
     *      If a rank currently has zero achievers, its $0.40 share goes to `poolReserve`.
     */
    function _distributeRankAchieverPool() internal {
        for (uint8 r = 1; r <= MAX_RANK; r++) {
            if (rankAchieverCount[r] == 0) {
                poolReserve += RANK_POOL_PER_LEVEL;
                emit RankPoolDistributed(r, RANK_POOL_PER_LEVEL, 0, true);
            } else {
                _injectIntoRankPool(r, RANK_POOL_PER_LEVEL);
            }
        }
    }

    function _injectIntoRankPool(uint8 _rank, uint256 _amount) internal {
        if (_rank < 1 || _rank > MAX_RANK) revert InvalidRank();
        uint256 count = rankAchieverCount[_rank];
        if (count == 0) revert NoAchieversInRank();

        uint256 scaledAmount = (_amount * ACC_PRECISION) + rankPoolRemainder[_rank];
        uint256 perAchiever = scaledAmount / count;
        rankPoolRemainder[_rank] = scaledAmount - (perAchiever * count);
        accRewardPerAchiever[_rank] += perAchiever;
        rankPoolTotalAllocated[_rank] += _amount;
        totalRankPoolPendingLiability += _amount;
        emit RankPoolDistributed(_rank, _amount, count, false);
    }

    // =========================================================================
    //                     RANK TRACKING & TEAM PROPAGATION
    // =========================================================================

    function _propagateTeamCountUpward(address _startNode, uint256 _count, uint256 _maxSteps)
        internal
        returns (uint256 stepsUsed, bool completed)
    {
        address current = _startNode;
        while (current != address(0) && stepsUsed < _maxSteps) {
            members[current].totalTeamCount += _count;
            _checkAndPromoteRank(current);
            current = members[current].sponsor;
            stepsUsed += 1;
        }

        if (current == address(0)) {
            completed = true;
        } else {
            pendingTeamPropagation[current] += _count;
        }
    }

    /**
     * @notice Permissionlessly flushes queued `totalTeamCount` updates for trees deeper than
     *         `MAX_TEAM_PROPAGATION_DEPTH` levels.
     */
    function propagatePendingTeam(address _from, uint256 _maxSteps) external whenNotPaused {
        if (_maxSteps == 0) revert InvalidSteps();
        uint256 pending = pendingTeamPropagation[_from];
        if (pending == 0) revert NoPendingPropagation();

        pendingTeamPropagation[_from] = 0;
        (uint256 stepsUsed, bool completed) = _propagateTeamCountUpward(_from, pending, _maxSteps);
        emit PendingTeamPropagated(_from, pending, stepsUsed, completed);
    }

    /**
     * @notice Permissionlessly resumes a member's direct-leg rank count propagation for trees
     *         deeper than `MAX_RANK_PROPAGATION_DEPTH` levels.
     */
    function continueRankPropagation(address _member, uint8 _rank, uint256 _maxSteps) external whenNotPaused {
        if (_rank < 1 || _rank > MAX_RANK) revert InvalidRank();
        if (_maxSteps == 0) revert InvalidSteps();
        if (!rankPropPending[_member][_rank]) revert NoPendingPropagation();

        address child = rankPropNextChild[_member][_rank];
        rankPropPending[_member][_rank] = false;
        rankPropNextChild[_member][_rank] = address(0);

        (uint256 stepsUsed, bool completed) = _propagateRankUpward(_member, child, _rank, _maxSteps);
        emit RankPropagationContinued(_member, _rank, stepsUsed, completed);
    }

    /**
     * @dev Checks whether `_member` qualifies for the next rank(s) and promotes them sequentially.
     *      Each rank is attained at most once; achieved lower ranks remain active in the pool
     *      and leg counters never decrement when a member promotes further.
     */
    function _checkAndPromoteRank(address _member) internal {
        Member storage m = members[_member];
        uint8 oldRank = m.rank;

        while (m.rank < MAX_RANK) {
            uint8 nextRank = m.rank + 1;
            if (!_qualifiesForRank(m, _member, nextRank)) {
                break;
            }

            m.rank = nextRank;

            if (!hasAchievedRank[_member][nextRank]) {
                hasAchievedRank[_member][nextRank] = true;
                userRankRewardDebt[_member][nextRank] = accRewardPerAchiever[nextRank];
                rankAchieverCount[nextRank] += 1;
                _rankAchievers[nextRank].push(_member);
            }

            emit RankPromoted(_member, oldRank, nextRank);
            oldRank = nextRank;

            _propagateRankUpward(_member, _member, nextRank, MAX_RANK_PROPAGATION_DEPTH);
            _onRankPromoted(_member, nextRank);
        }
    }

    function _qualifiesForRank(Member storage _m, address _addr, uint8 _rank) internal view returns (bool) {
        if (_rank == 1) {
            return _m.directReferralsCount >= RANK1_DIRECTS && _m.totalTeamCount >= RANK1_TEAM;
        } else if (_rank == 2) {
            return _m.directReferralsCount >= RANK2_DIRECTS
                && _m.totalTeamCount >= RANK2_TEAM
                && qualifiedLegsCount[_addr][1] >= REQUIRED_DIFFERENT_LEGS;
        } else if (_rank == 3) {
            return _m.directReferralsCount >= RANK3_DIRECTS
                && _m.totalTeamCount >= RANK3_TEAM
                && qualifiedLegsCount[_addr][2] >= REQUIRED_DIFFERENT_LEGS;
        } else if (_rank == 4) {
            return _m.directReferralsCount >= RANK4_DIRECTS
                && _m.totalTeamCount >= RANK4_TEAM
                && qualifiedLegsCount[_addr][3] >= REQUIRED_DIFFERENT_LEGS;
        } else if (_rank == 5) {
            return _m.directReferralsCount >= RANK5_DIRECTS
                && _m.totalTeamCount >= RANK5_TEAM
                && qualifiedLegsCount[_addr][4] >= REQUIRED_DIFFERENT_LEGS;
        }
        return false;
    }

    function _propagateRankUpward(
        address _promotedMember,
        address _startChild,
        uint8 _rank,
        uint256 _maxSteps
    ) internal returns (uint256 stepsUsed, bool completed) {
        address child = _startChild;
        address ancestor = members[child].sponsor;

        while (ancestor != address(0) && stepsUsed < _maxSteps) {
            uint256 newCount = legRankCount[ancestor][child][_rank] + 1;
            legRankCount[ancestor][child][_rank] = newCount;

            if (newCount == 1) {
                qualifiedLegsCount[ancestor][_rank] += 1;
                _checkAndPromoteRank(ancestor);
            }

            child = ancestor;
            ancestor = members[ancestor].sponsor;
            stepsUsed += 1;
        }

        if (ancestor == address(0)) {
            completed = true;
        } else {
            rankPropPending[_promotedMember][_rank] = true;
            rankPropNextChild[_promotedMember][_rank] = child;
        }
    }

    // =========================================================================
    //                          3. RANK CLAIMS & WITHDRAW
    // =========================================================================

    /**
     * @notice Settles pending 5-Level Rank Achiever Pool rewards into `claimableBalance`.
     */
    function claimRankRewards() external nonReentrant whenNotPaused returns (uint256 settled) {
        if (!members[msg.sender].isRegistered) revert NotRegistered();
        settled = _settleRankRewards(msg.sender);
        if (settled == 0) revert NoPendingRankRewards();
    }

    /**
     * @notice Withdraws the caller's full `claimableBalance` (including pending rank rewards)
     *         in BEP-20 USDT, protected by `nonReentrant`.
     */
    function withdraw() external virtual nonReentrant whenNotPaused {
        address user = msg.sender;
        if (!members[user].isRegistered) revert NotRegistered();

        // Allow Part 2 hook to settle any club rewards before payout.
        _onBeforeWithdraw(user);

        // Auto-settle any accrued rank achiever pool rewards.
        _settleRankRewards(user);

        uint256 amount = claimableBalance[user];
        if (amount == 0) revert NothingToWithdraw();

        // Checks-Effects-Interactions
        claimableBalance[user] = 0;
        totalClaimableBalances -= amount;
        totalWithdrawn[user] += amount;
        globalTotalWithdrawn += amount;

        _safeTransfer(usdt, user, amount);
        emit Withdrawn(user, amount);
    }

    function _settleRankRewards(address _member) internal returns (uint256 totalSettled) {
        for (uint8 r = 1; r <= MAX_RANK; r++) {
            if (!hasAchievedRank[_member][r]) continue;
            uint256 acc = accRewardPerAchiever[r];
            uint256 debt = userRankRewardDebt[_member][r];
            if (acc <= debt) continue;

            uint256 owed = (acc - debt) / ACC_PRECISION;
            if (owed > 0) {
                // Keep sub-wei fraction intact so repeated claims never lose precision.
                userRankRewardDebt[_member][r] = debt + (owed * ACC_PRECISION);
                totalSettled += owed;
            }
        }

        if (totalSettled > 0) {
            totalRankPoolPendingLiability -= totalSettled;
            _creditBalance(_member, totalSettled);
            rankIncomeEarned[_member] += totalSettled;
            emit RankRewardsClaimed(_member, totalSettled);
        }
    }

    // =========================================================================
    //                      INTERNAL BALANCE & POOL HELPERS
    // =========================================================================

    function _creditBalance(address _member, uint256 _amount) internal virtual {
        if (_amount == 0) return;
        claimableBalance[_member] += _amount;
        totalEarned[_member] += _amount;
        totalClaimableBalances += _amount;
    }

    function _deductBalance(address _member, uint256 _amount) internal virtual {
        if (claimableBalance[_member] < _amount) revert InsufficientBalance();
        claimableBalance[_member] -= _amount;
        totalClaimableBalances -= _amount;
    }

    function _creditGlobalClubPool(uint256 _amount) internal virtual {
        globalClubPool += _amount;
    }

    function _debitGlobalClubPool(uint256 _amount) internal virtual {
        if (globalClubPool < _amount) revert InsufficientGlobalClubPool();
        globalClubPool -= _amount;
    }

    function _setCurrentClub(address _member, uint8 _club) internal virtual {
        if (!members[_member].isRegistered) revert NotRegistered();
        if (_club > 8) revert InvalidClub();
        members[_member].currentClub = _club;
    }

    // Extension hooks for Part 2 inheritance.
    function _onMemberRegistered(address _member, address _sponsor, uint256 _seniorityIndex) internal virtual {}
    function _onBeforeWithdraw(address _member) internal virtual {}
    function _onRankPromoted(address _member, uint8 _newRank) internal virtual {}

    // =========================================================================
    //                PART 2 EXTERNAL MODULE CONNECTOR FUNCTIONS
    // =========================================================================

    function setGlobalClubModule(address _module) external onlyOwner {
        address prev = globalClubModule;
        globalClubModule = _module;
        emit GlobalClubModuleUpdated(prev, _module);
    }

    function creditMemberFromClub(address _member, uint256 _amount) external onlyAuthorizedClub whenNotPaused {
        if (!members[_member].isRegistered) revert NotRegistered();
        _creditBalance(_member, _amount);
    }

    function debitMemberForClub(address _member, uint256 _amount) external onlyAuthorizedClub whenNotPaused {
        if (!members[_member].isRegistered) revert NotRegistered();
        _deductBalance(_member, _amount);
    }

    /**
     * @notice Allocates `_amount` from `globalClubPool` into `_member`'s `claimableBalance`
     *         so all USDT remains safely vaulted in Part 1.
     */
    function allocateFromGlobalClubPool(address _member, uint256 _amount) external onlyAuthorizedClub whenNotPaused {
        if (!members[_member].isRegistered) revert NotRegistered();
        _debitGlobalClubPool(_amount);
        _creditBalance(_member, _amount);
    }

    function releaseGlobalClubPool(address _to, uint256 _amount) external onlyAuthorizedClub nonReentrant whenNotPaused {
        if (_to == address(0)) revert ZeroAddress();
        _debitGlobalClubPool(_amount);
        _safeTransfer(usdt, _to, _amount);
    }

    function addToGlobalClubPool(uint256 _amount) external onlyAuthorizedClub whenNotPaused {
        _creditGlobalClubPool(_amount);
    }

    function setMemberCurrentClub(address _member, uint8 _club) external onlyAuthorizedClub whenNotPaused {
        _setCurrentClub(_member, _club);
    }

    /**
     * @notice Executes a Basic $36 CLUB36 Auto Re-entry position funded by real USDT
     *         from the authorized Part 2 module under `_member`'s Self ID (`_sponsor`).
     *         Creates a new sequential position ID and seniority placement, updates
     *         `totalTeamCount` upward (without inflating `directReferralsCount`), and
     *         runs the full $36 distribution again.
     */
    function executeAutoReentry(address _member, address _sponsor)
        external
        onlyAuthorizedClub
        nonReentrant
        whenNotPaused
        returns (uint256 newPositionId, uint256 newSeniorityNumber)
    {
        if (!members[_member].isRegistered) revert NotRegistered();
        if (_sponsor == address(0) || !members[_sponsor].isRegistered) revert InvalidSponsor();

        uint256 balBefore = usdt.balanceOf(address(this));
        _safeTransferFrom(usdt, msg.sender, address(this), REGISTRATION_FEE);
        if (usdt.balanceOf(address(this)) - balBefore != REGISTRATION_FEE) {
            revert InvalidReceivedAmount();
        }

        newPositionId = nextMemberId;
        newSeniorityNumber = nextSeniorityNumber;
        nextMemberId = newPositionId + 1;
        nextSeniorityNumber = newSeniorityNumber + 1;
        totalPositions += 1;

        memberIdToAddress[newPositionId] = _member;
        positionRecords[newPositionId] = PositionRecord({
            positionId: newPositionId,
            owner: _member,
            sponsor: _sponsor,
            seniorityNumber: newSeniorityNumber,
            registrationTime: block.timestamp,
            isReentry: true
        });
        _memberPositions[_member].push(newPositionId);
        seniorityList.push(_member);

        uint256 idx = seniorityList.length - 1;

        // Propagate totalTeamCount upward from the member's sponsor without inflating directReferralsCount.
        address teamStart = members[_member].sponsor;
        if (teamStart != address(0)) {
            _propagateTeamCountUpward(teamStart, 1, MAX_TEAM_PROPAGATION_DEPTH);
        }

        emit AutoReentryExecuted(_member, _sponsor, newPositionId, newSeniorityNumber, block.timestamp);

        _distributeRegistrationFee(_member, _sponsor, idx);
    }

    /**
     * @notice Pulls exact USDT from the authorized club module and credits `_member`'s `claimableBalance`.
     */
    function depositAndCreditMember(address _member, uint256 _amount)
        external
        onlyAuthorizedClub
        nonReentrant
        whenNotPaused
    {
        if (!members[_member].isRegistered) revert NotRegistered();
        if (_amount == 0) revert InvalidAmount();
        uint256 balBefore = usdt.balanceOf(address(this));
        _safeTransferFrom(usdt, msg.sender, address(this), _amount);
        if (usdt.balanceOf(address(this)) - balBefore != _amount) revert InvalidReceivedAmount();
        _creditBalance(_member, _amount);
    }

    /**
     * @notice Pulls exact USDT from the authorized club module into locked `globalClubPool`.
     */
    function depositToGlobalClubPool(uint256 _amount) external onlyAuthorizedClub nonReentrant whenNotPaused {
        if (_amount == 0) revert InvalidAmount();
        uint256 balBefore = usdt.balanceOf(address(this));
        _safeTransferFrom(usdt, msg.sender, address(this), _amount);
        if (usdt.balanceOf(address(this)) - balBefore != _amount) revert InvalidReceivedAmount();
        _creditGlobalClubPool(_amount);
        totalCommunityPoolRouted += _amount;
        emit CommunityPoolRouted(3, _amount, msg.sender);
    }

    /**
     * @notice Deducts `_amount` from `_member`'s `claimableBalance` and transfers exact USDT
     *         to the authorized club module (e.g., for Club entry or Basic Auto Re-entry reserve).
     */
    function debitBalanceToModule(address _member, uint256 _amount)
        external
        onlyAuthorizedClub
        nonReentrant
        whenNotPaused
    {
        if (!members[_member].isRegistered) revert NotRegistered();
        if (_amount == 0) revert InvalidAmount();
        _deductBalance(_member, _amount);
        _safeTransfer(usdt, msg.sender, _amount);
    }

    // =========================================================================
    //                        OWNER POOL & ADMIN CONTROLS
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

    /**
     * @notice Rolls over funds from locked `poolReserve` (empty rank pools) into
     *         locked `globalClubPool` (3) or an active rank pool (4).
     *         Owner cannot withdraw `poolReserve` or `globalClubPool`.
     */
    function rolloverPoolReserve(uint8 _toPool, uint8 _rank, uint256 _amount) external onlyOwner whenNotPaused {
        if (_amount == 0 || _amount > poolReserve) revert InvalidAmount();
        poolReserve -= _amount;

        if (_toPool == 3) {
            globalClubPool += _amount;
        } else if (_toPool == 4) {
            _injectIntoRankPool(_rank, _amount);
        } else {
            revert InvalidAmount();
        }

        emit PoolRolledOver(2, _toPool, _rank, _amount);
    }

    function rescueForeignToken(address _token, address _to, uint256 _amount) external onlyOwner nonReentrant {
        if (_token == address(usdt)) revert CannotRescueUSDT();
        if (_to == address(0) || _token == address(0)) revert ZeroAddress();
        _safeTransfer(IERC20(_token), _to, _amount);
        emit ForeignTokenRescued(_token, _to, _amount);
    }

    // =========================================================================
    //                           CUSTOM SAFE ERC-20
    // =========================================================================

    function _safeTransfer(IERC20 _token, address _to, uint256 _value) internal {
        if (address(_token).code.length == 0) revert NotContract();
        (bool success, bytes memory data) = address(_token).call(
            abi.encodeWithSelector(_token.transfer.selector, _to, _value)
        );
        if (!(success && (data.length == 0 || abi.decode(data, (bool))))) {
            revert SafeTransferFailed();
        }
    }

    function _safeTransferFrom(
        IERC20 _token,
        address _from,
        address _to,
        uint256 _value
    ) internal {
        if (address(_token).code.length == 0) revert NotContract();
        (bool success, bytes memory data) = address(_token).call(
            abi.encodeWithSelector(_token.transferFrom.selector, _from, _to, _value)
        );
        if (!(success && (data.length == 0 || abi.decode(data, (bool))))) {
            revert SafeTransferFromFailed();
        }
    }

    // =========================================================================
    //                              VIEW HELPERS
    // =========================================================================

    function seniorityListLength() external view returns (uint256) {
        return seniorityList.length;
    }

    function getSenioritySlice(uint256 _offset, uint256 _limit) external view returns (address[] memory slice) {
        uint256 len = seniorityList.length;
        if (_offset >= len || _limit == 0) return new address[](0);
        uint256 end = _offset + _limit;
        if (end > len) end = len;
        slice = new address[](end - _offset);
        for (uint256 i = _offset; i < end; i++) {
            slice[i - _offset] = seniorityList[i];
        }
    }

    function getDirectReferrals(address _member) external view returns (address[] memory) {
        return directReferrals[_member];
    }

    function getTierBonus(uint8 _tier) external pure returns (uint256) {
        return _tierBonus(_tier);
    }

    function getMember(address _member) external view returns (Member memory) {
        return members[_member];
    }

    function getRankAchievers(uint8 _rank, uint256 _offset, uint256 _limit)
        external
        view
        returns (address[] memory slice)
    {
        if (_rank < 1 || _rank > MAX_RANK) revert InvalidRank();
        address[] storage arr = _rankAchievers[_rank];
        uint256 len = arr.length;
        if (_offset >= len || _limit == 0) return new address[](0);
        uint256 end = _offset + _limit;
        if (end > len) end = len;
        slice = new address[](end - _offset);
        for (uint256 i = _offset; i < end; i++) {
            slice[i - _offset] = arr[i];
        }
    }

    function pendingRankRewards(address _member) public view returns (uint256 totalPending) {
        for (uint8 r = 1; r <= MAX_RANK; r++) {
            if (!hasAchievedRank[_member][r]) continue;
            uint256 acc = accRewardPerAchiever[r];
            uint256 debt = userRankRewardDebt[_member][r];
            if (acc > debt) {
                totalPending += (acc - debt) / ACC_PRECISION;
            }
        }
    }

    function totalAvailableToWithdraw(address _member) external view returns (uint256) {
        return claimableBalance[_member] + pendingRankRewards(_member);
    }

    function getSingleLegNeighbors(address _member)
        external
        view
        returns (address[10] memory uplines, address[10] memory downlines)
    {
        if (!members[_member].isRegistered) revert NotRegistered();
        uint256 idx = members[_member].seniorityNumber - 1;
        uint256 len = seniorityList.length;

        for (uint256 step = 1; step <= SINGLE_LEG_SIDE_COUNT; step++) {
            if (idx >= step) uplines[step - 1] = seniorityList[idx - step];
            uint256 dIdx = idx + step;
            if (dIdx < len) downlines[step - 1] = seniorityList[dIdx];
        }
    }

    function getMemberPositions(address _member) external view returns (uint256[] memory) {
        return _memberPositions[_member];
    }

    function getPositionRecord(uint256 _positionId) external view returns (PositionRecord memory) {
        return positionRecords[_positionId];
    }

    function totalAccountedLiabilities() external view returns (uint256) {
        return totalClaimableBalances
            + poolReserve
            + globalClubPool
            + totalRankPoolPendingLiability;
    }
}
