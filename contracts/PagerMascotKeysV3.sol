// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * PagerMascotKeysV3
 * -----------------
 * ERC-1155 mascot keys on Base.
 *
 * Changes vs V2:
 *  - Payments use the PAGER token instead of HASH.
 *  - Free mascots: `createFreeMascot()` costs nothing and `price == 0` means
 *    anyone can mint with no payment. `setPrice()` can turn a mascot paid/free.
 *  - A single supply counter (`totalMinted`) replaces the duplicated
 *    `currentSupply` / `totalSold` pair.
 *  - `deleteMascot` is only allowed before any key is sold (`totalMinted == 1`).
 *  - Dead surface removed (getAllMascots, batchGetKeys, batchHasBalance,
 *    getUserMascotsCompact, getUserMascotCount, withdrawETH).
 */
contract PagerMascotKeysV3 is ERC1155, Ownable, ERC2981, ReentrancyGuard {
    using Strings for uint256;

    uint256 public constant MAX_SUPPLY = 10_000;      // keys per mascot
    uint256 public constant MAX_MASCOTS = 10_000;     // total mascots
    // Start IDs high so they never collide with V2 rows (mascots_dna is keyed by id).
    uint256 public constant TOKEN_ID_OFFSET = 1_000_000;
    uint96 public constant ROYALTY_BPS = 2000;        // 20% ERC-2981
    uint256 public constant TEAM_FEE_BPS = 500;       // 5% of each mint
    uint256 public constant BPS_DENOMINATOR = 10_000;
    uint256 public constant CREATION_FEE = 500 ether; // 500 PAGER

    IERC20 public immutable pagerToken;

    string public name = "Pager Mascot Keys";
    string public symbol = "PMK";

    struct MascotKey {
        address creator;
        uint256 price;        // in PAGER wei; 0 = free mascot
        uint32 totalMinted;   // includes the creator's first key
        bool exists;
    }

    address public teamWallet;
    uint256 public nextTokenId;

    string public collectionMetadata = "ipfs://bafkreibgkoo4zv3mctvyghtzhx5utmperwkfzl4jpwoes2f2ymfefmz3ea";
    string public baseURI;

    mapping(uint256 => MascotKey) public keys;
    uint256[] public allTokenIds;

    mapping(address => uint256[]) private userTokens;
    mapping(address => mapping(uint256 => bool)) private userTokenExists;

    event CreationFeePaid(address indexed creator, uint256 amount);
    event MascotCreated(uint256 indexed tokenId, address indexed creator, uint256 price, bool isFreeMascot);
    event MascotMinted(uint256 indexed tokenId, address indexed buyer);
    event MascotDiscarded(uint256 indexed tokenId, address indexed user);
    event MascotDeleted(uint256 indexed tokenId);
    event PriceUpdated(uint256 indexed tokenId, uint256 newPrice);

    constructor(address _pagerToken, address _teamWallet, string memory _baseURI)
        ERC1155("")
        Ownable(msg.sender)
    {
        require(_pagerToken != address(0), "Invalid token");
        require(_teamWallet != address(0), "Invalid wallet");

        pagerToken = IERC20(_pagerToken);
        teamWallet = _teamWallet;
        baseURI = _baseURI;
        nextTokenId = TOKEN_ID_OFFSET;
        _setDefaultRoyalty(_teamWallet, ROYALTY_BPS);
    }

    // =====================================================
    // CORE
    // =====================================================

    /// @notice Create a paid mascot. Charges CREATION_FEE in PAGER.
    function createMascot(uint256 _price) external nonReentrant {
        require(_price > 0, "Use createFreeMascot");
        require(pagerToken.transferFrom(msg.sender, teamWallet, CREATION_FEE), "Creation fee failed");
        emit CreationFeePaid(msg.sender, CREATION_FEE);
        _create(msg.sender, _price);
    }

    /// @notice Create a free mascot: no creation fee, price 0, free to mint.
    function createFreeMascot() external nonReentrant {
        _create(msg.sender, 0);
    }

    function _create(address creator, uint256 price) private {
        require(nextTokenId < TOKEN_ID_OFFSET + MAX_MASCOTS, "Max mascots");

        uint256 tokenId = nextTokenId++;

        keys[tokenId] = MascotKey({
            creator: creator,
            price: price,
            totalMinted: 1,
            exists: true
        });

        allTokenIds.push(tokenId);
        _mint(creator, tokenId, 1, "");

        emit MascotCreated(tokenId, creator, price, price == 0);
    }

    function mintKey(uint256 _tokenId) external nonReentrant {
        MascotKey storage k = keys[_tokenId];
        require(k.exists, "Not exist");
        require(k.totalMinted < MAX_SUPPLY, "Sold out");

        if (k.price > 0) {
            uint256 teamFee = (k.price * TEAM_FEE_BPS) / BPS_DENOMINATOR;
            uint256 creatorShare = k.price - teamFee;

            require(pagerToken.transferFrom(msg.sender, teamWallet, teamFee), "Team fee");
            require(pagerToken.transferFrom(msg.sender, k.creator, creatorShare), "Creator fee");
        }

        k.totalMinted++;
        _mint(msg.sender, _tokenId, 1, "");

        emit MascotMinted(_tokenId, msg.sender);
    }

    function discardMascot(uint256 _tokenId) external {
        require(balanceOf(msg.sender, _tokenId) > 0, "Not owner");
        safeTransferFrom(msg.sender, teamWallet, _tokenId, 1, "");
        emit MascotDiscarded(_tokenId, msg.sender);
    }

    /// @notice Creator can change the price at any time. `0` makes it free.
    function setPrice(uint256 _tokenId, uint256 _newPrice) external {
        MascotKey storage k = keys[_tokenId];
        require(k.exists, "Not exist");
        require(k.creator == msg.sender, "Only creator");
        k.price = _newPrice;
        emit PriceUpdated(_tokenId, _newPrice);
    }

    /// @notice Owner can delete a mascot before any key is sold.
    function deleteMascot(uint256 _tokenId) external onlyOwner {
        MascotKey storage k = keys[_tokenId];
        require(k.exists, "Already deleted");
        require(k.totalMinted == 1, "Keys sold");

        k.exists = false;
        _removeFromAllTokens(_tokenId);

        emit MascotDeleted(_tokenId);
    }

    // =====================================================
    // VIEWS
    // =====================================================

    function isFree(uint256 _tokenId) external view returns (bool) {
        return keys[_tokenId].exists && keys[_tokenId].price == 0;
    }

    /// @notice Active (non-deleted) mascots with details, paginated.
    function getActiveMascots(uint256 offset, uint256 limit)
        external
        view
        returns (
            uint256[] memory tokenIds,
            MascotKey[] memory details,
            uint256 totalActive
        )
    {
        uint256 total = allTokenIds.length;

        uint256 activeCount = 0;
        for (uint256 i = 0; i < total; i++) {
            if (keys[allTokenIds[i]].exists) {
                activeCount++;
            }
        }
        totalActive = activeCount;

        if (offset >= activeCount) {
            return (new uint256[](0), new MascotKey[](0), activeCount);
        }

        uint256 end = offset + limit > activeCount ? activeCount : offset + limit;
        uint256 len = end - offset;

        tokenIds = new uint256[](len);
        details = new MascotKey[](len);

        uint256 activeIdx = 0;
        uint256 collected = 0;

        for (uint256 i = 0; i < total && collected < len; i++) {
            if (keys[allTokenIds[i]].exists) {
                if (activeIdx >= offset) {
                    uint256 localIdx = activeIdx - offset;
                    tokenIds[localIdx] = allTokenIds[i];
                    details[localIdx] = keys[allTokenIds[i]];
                    collected++;
                }
                activeIdx++;
            }
        }

        return (tokenIds, details, activeCount);
    }

    /// @notice Everything a wallet holds: token IDs, balances and mascot details.
    function getUserMascots(address _owner)
        external
        view
        returns (
            uint256[] memory tokenIds,
            uint256[] memory balances,
            MascotKey[] memory details
        )
    {
        uint256[] storage list = userTokens[_owner];
        uint256 len = list.length;

        tokenIds = new uint256[](len);
        balances = new uint256[](len);
        details = new MascotKey[](len);

        for (uint256 i = 0; i < len; i++) {
            tokenIds[i] = list[i];
            balances[i] = balanceOf(_owner, list[i]);
            details[i] = keys[list[i]];
        }

        return (tokenIds, balances, details);
    }

    function totalMascots() external view returns (uint256) {
        return allTokenIds.length;
    }

    // =====================================================
    // METADATA
    // =====================================================

    function uri(uint256 _tokenId) public view override returns (string memory) {
        require(keys[_tokenId].exists, "Nonexistent token");
        return string(abi.encodePacked(baseURI, _tokenId.toString(), ".json"));
    }

    function contractURI() public view returns (string memory) {
        return collectionMetadata;
    }

    // =====================================================
    // ADMIN
    // =====================================================

    function setBaseURI(string memory _newBaseURI) external onlyOwner {
        baseURI = _newBaseURI;
    }

    function setCollectionMetadata(string memory _newMetadata) external onlyOwner {
        collectionMetadata = _newMetadata;
    }

    function setTeamWallet(address _newWallet) external onlyOwner {
        require(_newWallet != address(0), "Invalid address");
        teamWallet = _newWallet;
        _setDefaultRoyalty(_newWallet, ROYALTY_BPS);
    }

    // =====================================================
    // INTERNAL
    // =====================================================

    function _removeFromAllTokens(uint256 _tokenId) private {
        uint256 len = allTokenIds.length;
        for (uint256 i = 0; i < len; i++) {
            if (allTokenIds[i] == _tokenId) {
                allTokenIds[i] = allTokenIds[len - 1];
                allTokenIds.pop();
                break;
            }
        }
    }

    function _update(
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory values
    ) internal virtual override {
        super._update(from, to, ids, values);

        if (to != address(0)) {
            for (uint256 i = 0; i < ids.length; i++) {
                if (values[i] > 0 && !userTokenExists[to][ids[i]]) {
                    userTokens[to].push(ids[i]);
                    userTokenExists[to][ids[i]] = true;
                }
            }
        }

        if (from != address(0)) {
            for (uint256 i = 0; i < ids.length; i++) {
                if (balanceOf(from, ids[i]) == 0) {
                    userTokenExists[from][ids[i]] = false;
                    _removeUserToken(from, ids[i]);
                }
            }
        }
    }

    function _removeUserToken(address user, uint256 tokenId) private {
        uint256[] storage tokens = userTokens[user];
        for (uint256 i = 0; i < tokens.length; i++) {
            if (tokens[i] == tokenId) {
                tokens[i] = tokens[tokens.length - 1];
                tokens.pop();
                break;
            }
        }
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC1155, ERC2981)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
