// SPDX-License-Identifier: MIT
pragma solidity ^0.8.21;


import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title GaslessNFT
 * @author Saniya
 * @notice Gasless ERC721 certificate system
 * @dev Uses meta-transactions with trusted relayer
 */
contract GaslessNFT is ERC721, ReentrancyGuard {
    using ECDSA for bytes32;

    /// @notice Admin (college)
    address public admin;

    /// @notice Trusted relayer
    address public relayer;

    /// @notice Nonces for replay protection
    mapping(address => uint256) public nonces;

    event ContractDeployed(address admin);
    event CertificateMinted(address indexed to, uint256 tokenId);
    event CertificateRevoked(uint256 tokenId);
    event GaslessTransfer(
        address indexed from,
        address indexed to,
        uint256 tokenId,
        address relayer
    );

    modifier onlyAdmin() {
        require(msg.sender == admin, "Not admin");
        _;
    }

    modifier onlyRelayer() {
        require(msg.sender == relayer, "Not relayer");
        _;
    }

    constructor() ERC721("GaslessNFT", "GNFT") {
        admin = msg.sender;
        emit ContractDeployed(admin);
    }

    /// @notice Set trusted relayer
    function setRelayer(address _relayer) external onlyAdmin {
        require(_relayer != address(0), "Zero relayer");
        relayer = _relayer;
    }

    /// @notice Mint certificate NFT
    function mint(address to, uint256 tokenId)
        external
        onlyAdmin
        nonReentrant
    {
        require(to != address(0), "Zero address");
        _safeMint(to, tokenId);
        emit CertificateMinted(to, tokenId);
    }

    /// @notice Revoke certificate
    function revoke(uint256 tokenId) external onlyAdmin {
        _burn(tokenId);
        emit CertificateRevoked(tokenId);
    }

    struct ForwardRequest {
        address from;
        address to;
        uint256 tokenId;
        uint256 nonce;
    }

    /// @notice Execute gasless transfer
    function execute(
        ForwardRequest calldata req,
        bytes calldata signature
    ) external onlyRelayer {
        require(nonces[req.from] == req.nonce, "Invalid nonce");
        require(ownerOf(req.tokenId) == req.from, "Not owner");

        bytes32 hash = keccak256(
            abi.encode(
                block.chainid,
                address(this),
                req.from,
                req.to,
                req.tokenId,
                req.nonce
            )
        );

        bytes32 ethHash = MessageHashUtils.toEthSignedMessageHash(hash);
        address signer = ECDSA.recover(ethHash, signature);

        require(signer == req.from, "Bad signature");

        nonces[req.from]++;
        _transfer(req.from, req.to, req.tokenId);

        emit GaslessTransfer(req.from, req.to, req.tokenId, msg.sender);
    }

    /// @inheritdoc ERC721
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
