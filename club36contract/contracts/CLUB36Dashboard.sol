// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20Balance {
    function balanceOf(address account) external view returns (uint256);
}

interface ICLUB36CoreView {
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
    function totalMembers() external view returns (uint256);
    function totalPositions() external view returns (uint256);
    function totalClaimableBalances() external view returns (uint256);
    function globalTotalWithdrawn() external view returns (uint256);
    function poolReserve() external view returns (uint256);
    function globalClubPool() external view returns (uint256);
    function totalCommunityPoolRouted() external view returns (uint256);
    function totalRankPoolPendingLiability() external view returns (uint256);
    function totalAccountedLiabilities() external view returns (uint256);

    function getMember(address _member) external view returns (Member memory);
    function getMemberPositions(address _member) external view returns (uint256[] memory);
    function claimableBalance(address _member) external view returns (uint256);
    function totalEarned(address _member) external view returns (uint256);
    function totalWithdrawn(address _member) external view returns (uint256);
    function directIncomeEarned(address _member) external view returns (uint256);
    function levelIncomeEarned(address _member) external view returns (uint256);
    function singleLegIncomeEarned(address _member) external view returns (uint256);
    function incomeSharingEarned(address _member) external view returns (uint256);
    function rankIncomeEarned(address _member) external view returns (uint256);
    function pendingRankRewards(address _member) external view returns (uint256);
    function totalAvailableToWithdraw(address _member) external view returns (uint256);
    function getSingleLegNeighbors(address _member)
        external
        view
        returns (address[10] memory uplines, address[10] memory downlines);
}

interface ICLUB36ClubView {
    struct ClubConfig {
        string name;
        uint256 entry;
        uint256 total;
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

    struct ReentryRecord {
        uint256 reentryId;
        uint256 positionId;
        address member;
        address selfSponsor;
        uint256 seniorityNumber;
        uint256 timestamp;
        uint256 amount;
    }

    function getClubConfig(uint8 _clubId) external pure returns (ClubConfig memory);
    function getClubPositionRaw(uint8 _clubId, uint256 _posId) external view returns (ClubPosition memory);
    function getClubLength(uint8 _clubId) external view returns (uint256);
    function getMemberClubPositions(address _member, uint8 _clubId) external view returns (uint256[] memory);
    function memberClubCompletedCount(address _member, uint8 _clubId) external view returns (uint256);
    function memberClubEarned(address _member, uint8 _clubId) external view returns (uint256);
    function clubReserve(uint8 _clubId) external view returns (uint256);
    function clubCompletedCount(uint8 _clubId) external view returns (uint256);
    function clubAutoWithdrawnTotal(uint8 _clubId) external view returns (uint256);
    function club10PercentTotal(uint8 _clubId) external view returns (uint256);
    function club1AutoEntryCursor() external view returns (uint256);
    function getWaitingCompletionCount(uint8 _clubId) external view returns (uint256);
    function pendingActionQueueLength() external view returns (uint256);
    function pendingActionReserve() external view returns (uint256);
    function pendingClubWithdrawal(address _member) external view returns (uint256);
    function totalPendingClubWithdrawals() external view returns (uint256);
    function pendingUpgradeBalance(address _member, uint8 _clubId) external view returns (uint256);
    function totalPendingUpgradeReserves() external view returns (uint256);
    function globalClubAutoWithdrawEarned(address _member) external view returns (uint256);
    function globalClub10PercentEarned(address _member) external view returns (uint256);
    function totalClubEntries() external view returns (uint256);
    function totalClubCompletions() external view returns (uint256);
    function totalClubAutoWithdrawalsPaid() external view returns (uint256);
    function totalClub10PercentDistributed() external view returns (uint256);
    function totalClubMissedToPool() external view returns (uint256);
    function reentryReserve(address _member) external view returns (uint256);
    function totalBasicReentryReserves() external view returns (uint256);
    function totalBasicReentries() external view returns (uint256);
    function getMemberReentryCount(address _member) external view returns (uint256);
    function getMemberReentryHistory(address _member) external view returns (ReentryRecord[] memory);
    function getGlobalReentryHistorySlice(uint256 _offset, uint256 _limit) external view returns (ReentryRecord[] memory);
    function totalClubVaultReserves() external view returns (uint256);
    function totalModuleLiabilities() external view returns (uint256);
}

/**
 * @title CLUB36Dashboard
 * @notice Stateless read-only Member & Admin Dashboard aggregator for CLUB36 Core (Part 1)
 *         and CLUB36 Global Club (Part 2). Zero state mutation, zero external imports.
 */
contract CLUB36Dashboard {
    error ZeroAddress();
    error InvalidClub();
    error InvalidPosId();

    uint8 private constant NUM_CLUBS = 8;
    uint256 private constant MIN_DIRECTS = 3;

    ICLUB36CoreView public immutable core;
    ICLUB36ClubView public immutable club;
    IERC20Balance public immutable usdt;

    struct UserOverview {
        uint256 memberId;
        uint256 seniorityNumber;
        address sponsor;
        address wallet;
        uint256 registrationTime;
        bool isRegistered;
        uint256 directReferralsCount;
        uint256 totalTeamCount;
        uint8 rank;
        uint8 currentClub;
        uint256 directIncome;
        uint256 levelIncome;
        uint256 singleLegIncome;
        uint256 incomeSharingIncome;
        uint256 rankIncome;
        uint256 globalClubAutoWithdrawIncome;
        uint256 globalClub10PercentIncome;
        uint256 totalEarnedCombined;
        uint256 claimableBalance;
        uint256 pendingRankRewards;
        uint256 totalAvailableToWithdraw;
        uint256 totalWithdrawn;
        uint256 reentryReserve;
        uint256 reentryCount;
        uint256 pendingClubWithdrawal;
        bool qualifiedForClub;
    }

    struct ClubPositionView {
        uint256 posId;
        address owner;
        uint256 parentPosId;
        uint256 grandparentPosId;
        uint256[3] tier1PosIds;
        address[3] tier1Owners;
        uint256[9] tier2PosIds;
        address[9] tier2Owners;
        uint8 tier1Count;
        uint8 tier2Count;
        bool matrixFilled;
        bool settled;
        bool isReentry;
        bool isUpgrade;
        uint256 createdAt;
        uint256 completedAt;
    }

    struct ClubStats {
        uint8 clubId;
        string name;
        uint256 entry;
        uint256 minDirects;
        uint256 minTeam;
        uint256 totalPositions;
        uint256 completedPositions;
        uint256 waitingPositions;
        uint256 vaultBalance;
        uint256 totalAutoWithdrawn;
        uint256 total10PercentDistributed;
    }

    struct PlatformTotals {
        uint256 totalMembers;
        uint256 totalPositions;
        uint256 totalBasicReentries;
        uint256 totalClaimableBalances;
        uint256 globalTotalWithdrawn;
        uint256 poolReserve;
        uint256 globalClubPool;
        uint256 totalCommunityPoolRouted;
        uint256 rankPoolPendingLiability;
        uint256 club1AutoEntryCursor;
        uint256 totalClubEntries;
        uint256 totalClubCompletions;
        uint256 totalClubAutoWithdrawalsPaid;
        uint256 totalClub10PercentDistributed;
        uint256 totalClubMissedToPool;
        uint256 totalPendingClubWithdrawals;
        uint256 totalPendingUpgradeReserves;
        uint256 totalBasicReentryReserves;
        uint256 totalClubVaultReserves;
        uint256 pendingActionReserve;
        uint256 pendingActionQueueLength;
        uint256 coreUsdtBalance;
        uint256 moduleUsdtBalance;
        bool coreSolvencyOk;
        bool moduleSolvencyOk;
    }

    constructor(address _core, address _club) {
        if (_core == address(0) || _club == address(0)) revert ZeroAddress();
        core = ICLUB36CoreView(_core);
        club = ICLUB36ClubView(_club);
        usdt = IERC20Balance(ICLUB36CoreView(_core).usdt());
    }

    function getUserOverview(address _member) external view returns (UserOverview memory ov) {
        ICLUB36CoreView.Member memory m = core.getMember(_member);
        ov.memberId = m.memberId;
        ov.seniorityNumber = m.seniorityNumber;
        ov.sponsor = m.sponsor;
        ov.wallet = m.wallet;
        ov.registrationTime = m.registrationTime;
        ov.isRegistered = m.isRegistered;
        ov.directReferralsCount = m.directReferralsCount;
        ov.totalTeamCount = m.totalTeamCount;
        ov.rank = m.rank;
        ov.currentClub = m.currentClub;
        ov.directIncome = core.directIncomeEarned(_member);
        ov.levelIncome = core.levelIncomeEarned(_member);
        ov.singleLegIncome = core.singleLegIncomeEarned(_member);
        ov.incomeSharingIncome = core.incomeSharingEarned(_member);
        ov.rankIncome = core.rankIncomeEarned(_member);
        ov.globalClubAutoWithdrawIncome = club.globalClubAutoWithdrawEarned(_member);
        ov.globalClub10PercentIncome = club.globalClub10PercentEarned(_member);
        ov.totalEarnedCombined = core.totalEarned(_member);
        ov.claimableBalance = core.claimableBalance(_member);
        ov.pendingRankRewards = core.pendingRankRewards(_member);
        ov.totalAvailableToWithdraw = core.totalAvailableToWithdraw(_member);
        ov.totalWithdrawn = core.totalWithdrawn(_member);
        ov.reentryReserve = club.reentryReserve(_member);
        ov.reentryCount = club.getMemberReentryCount(_member);
        ov.pendingClubWithdrawal = club.pendingClubWithdrawal(_member);
        ov.qualifiedForClub = m.directReferralsCount >= MIN_DIRECTS;
    }

    function get15LevelUplines(address _member)
        external
        view
        returns (address[15] memory uplines, uint256[15] memory memberIds, uint8[15] memory ranks)
    {
        address current = core.getMember(_member).sponsor;
        for (uint8 i = 0; i < 15 && current != address(0); i++) {
            ICLUB36CoreView.Member memory m = core.getMember(current);
            uplines[i] = current;
            memberIds[i] = m.memberId;
            ranks[i] = m.rank;
            current = m.sponsor;
        }
    }

    function get20LevelSingleLeg(address _member)
        external
        view
        returns (
            address[10] memory uplines,
            uint256[10] memory uplineDirects,
            bool[10] memory uplineEligible,
            address[10] memory downlines,
            uint256[10] memory downlineDirects,
            bool[10] memory downlineEligible
        )
    {
        (uplines, downlines) = core.getSingleLegNeighbors(_member);
        for (uint8 i = 0; i < 10; i++) {
            if (uplines[i] != address(0)) {
                uplineDirects[i] = core.getMember(uplines[i]).directReferralsCount;
                uplineEligible[i] = uplineDirects[i] >= MIN_DIRECTS;
            }
            if (downlines[i] != address(0)) {
                downlineDirects[i] = core.getMember(downlines[i]).directReferralsCount;
                downlineEligible[i] = downlineDirects[i] >= MIN_DIRECTS;
            }
        }
    }

    function getClubPosition(uint8 _clubId, uint256 _posId) public view returns (ClubPositionView memory v) {
        if (_clubId < 1 || _clubId > NUM_CLUBS) revert InvalidClub();
        uint256 len = club.getClubLength(_clubId);
        if (_posId == 0 || _posId > len) revert InvalidPosId();

        ICLUB36ClubView.ClubPosition memory p = club.getClubPositionRaw(_clubId, _posId);
        v.posId = _posId;
        v.owner = p.owner;
        v.parentPosId = p.parentPosId;
        v.grandparentPosId = p.grandparentPosId;
        v.tier1PosIds = p.tier1PosIds;
        v.tier2PosIds = p.tier2PosIds;
        v.tier1Count = p.tier1Count;
        v.tier2Count = p.tier2Count;
        v.matrixFilled = p.matrixFilled;
        v.settled = p.settled;
        v.isReentry = p.isReentry;
        v.isUpgrade = p.isUpgrade;
        v.createdAt = p.createdAt;
        v.completedAt = p.completedAt;

        for (uint8 i = 0; i < p.tier1Count; i++) {
            v.tier1Owners[i] = club.getClubPositionRaw(_clubId, p.tier1PosIds[i]).owner;
        }
        for (uint8 i = 0; i < p.tier2Count; i++) {
            v.tier2Owners[i] = club.getClubPositionRaw(_clubId, p.tier2PosIds[i]).owner;
        }
    }

    function getClubQueueSlice(uint8 _clubId, uint256 _offset, uint256 _limit)
        external
        view
        returns (ClubPositionView[] memory slice)
    {
        if (_clubId < 1 || _clubId > NUM_CLUBS) revert InvalidClub();
        uint256 len = club.getClubLength(_clubId);
        if (_offset >= len || _limit == 0) return new ClubPositionView[](0);
        uint256 end = _offset + _limit;
        if (end > len) end = len;
        slice = new ClubPositionView[](end - _offset);
        for (uint256 i = _offset; i < end; i++) {
            slice[i - _offset] = getClubPosition(_clubId, i + 1);
        }
    }

    function getMemberClubSummary(address _member)
        external
        view
        returns (
            uint256[8] memory posCounts,
            uint256[8] memory completedCounts,
            uint256[8] memory earnedPerClub,
            uint256[8] memory pendingUpgrades
        )
    {
        for (uint8 c = 1; c <= NUM_CLUBS; c++) {
            posCounts[c - 1] = club.getMemberClubPositions(_member, c).length;
            completedCounts[c - 1] = club.memberClubCompletedCount(_member, c);
            earnedPerClub[c - 1] = club.memberClubEarned(_member, c);
            pendingUpgrades[c - 1] = club.pendingUpgradeBalance(_member, c);
        }
    }

    function getMemberReentryHistory(address _member)
        external
        view
        returns (ICLUB36ClubView.ReentryRecord[] memory)
    {
        return club.getMemberReentryHistory(_member);
    }

    function getGlobalReentryHistorySlice(uint256 _offset, uint256 _limit)
        external
        view
        returns (ICLUB36ClubView.ReentryRecord[] memory)
    {
        return club.getGlobalReentryHistorySlice(_offset, _limit);
    }

    function getMemberPositions(address _member) external view returns (uint256[] memory) {
        return core.getMemberPositions(_member);
    }

    function getAllClubsStats() external view returns (ClubStats[8] memory stats) {
        for (uint8 c = 1; c <= NUM_CLUBS; c++) {
            ICLUB36ClubView.ClubConfig memory cfg = club.getClubConfig(c);
            stats[c - 1] = ClubStats({
                clubId: c,
                name: cfg.name,
                entry: cfg.entry,
                minDirects: cfg.minDirects,
                minTeam: cfg.minTeam,
                totalPositions: club.getClubLength(c),
                completedPositions: club.clubCompletedCount(c),
                waitingPositions: club.getWaitingCompletionCount(c),
                vaultBalance: club.clubReserve(c),
                totalAutoWithdrawn: club.clubAutoWithdrawnTotal(c),
                total10PercentDistributed: club.club10PercentTotal(c)
            });
        }
    }

    function getGlobalPlatformTotals() external view returns (PlatformTotals memory t) {
        t.totalMembers = core.totalMembers();
        t.totalPositions = core.totalPositions();
        t.totalBasicReentries = club.totalBasicReentries();
        t.totalClaimableBalances = core.totalClaimableBalances();
        t.globalTotalWithdrawn = core.globalTotalWithdrawn();
        t.poolReserve = core.poolReserve();
        t.globalClubPool = core.globalClubPool();
        t.totalCommunityPoolRouted = core.totalCommunityPoolRouted();
        t.rankPoolPendingLiability = core.totalRankPoolPendingLiability();
        t.club1AutoEntryCursor = club.club1AutoEntryCursor();
        t.totalClubEntries = club.totalClubEntries();
        t.totalClubCompletions = club.totalClubCompletions();
        t.totalClubAutoWithdrawalsPaid = club.totalClubAutoWithdrawalsPaid();
        t.totalClub10PercentDistributed = club.totalClub10PercentDistributed();
        t.totalClubMissedToPool = club.totalClubMissedToPool();
        t.totalPendingClubWithdrawals = club.totalPendingClubWithdrawals();
        t.totalPendingUpgradeReserves = club.totalPendingUpgradeReserves();
        t.totalBasicReentryReserves = club.totalBasicReentryReserves();
        t.totalClubVaultReserves = club.totalClubVaultReserves();
        t.pendingActionReserve = club.pendingActionReserve();
        t.pendingActionQueueLength = club.pendingActionQueueLength();
        t.coreUsdtBalance = usdt.balanceOf(address(core));
        t.moduleUsdtBalance = usdt.balanceOf(address(club));
        t.coreSolvencyOk = t.coreUsdtBalance >= core.totalAccountedLiabilities();
        t.moduleSolvencyOk = t.moduleUsdtBalance >= club.totalModuleLiabilities();
    }
}
