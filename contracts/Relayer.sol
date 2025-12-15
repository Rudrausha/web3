// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Relayer Contract
 * @notice Executes transactions on behalf of users after initial approval
 * @dev Users sign a session message once, then relayer can execute transactions silently
 */
contract Relayer {
    // Session structure
    struct Session {
        address user;
        uint256 expiresAt;
        bool active;
    }

    // Mapping: user => chainId => session
    mapping(address => mapping(uint256 => Session)) public sessions;
    
    // Mapping: user => nonce (to prevent replay attacks)
    mapping(address => uint256) public nonces;
    
    // Owner of the relayer contract
    address public owner;
    
    // Events
    event SessionCreated(address indexed user, uint256 chainId, uint256 expiresAt);
    event TransactionExecuted(
        address indexed user,
        address indexed to,
        uint256 value,
        bytes data,
        bytes32 txHash
    );
    event SessionRevoked(address indexed user, uint256 chainId);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @notice Create a session for silent transactions
     * @param user The user address
     * @param chainId The chain ID
     * @param expiresAt Unix timestamp when session expires
     * @param signature ECDSA signature of the session message
     */
    function createSession(
        address user,
        uint256 chainId,
        uint256 expiresAt,
        bytes calldata signature
    ) external {
        require(user != address(0), "Invalid user");
        require(expiresAt > block.timestamp, "Expired timestamp");
        
        // Verify signature
        bytes32 messageHash = keccak256(
            abi.encodePacked(
                "\x19Ethereum Signed Message:\n32",
                keccak256(abi.encodePacked(user, chainId, expiresAt, address(this)))
            )
        );
        
        address signer = recoverSigner(messageHash, signature);
        require(signer == user, "Invalid signature");
        
        sessions[user][chainId] = Session({
            user: user,
            expiresAt: expiresAt,
            active: true
        });
        
        emit SessionCreated(user, chainId, expiresAt);
    }

    /**
     * @notice Execute a transaction on behalf of a user (TRUE SILENT - no signature needed)
     * @dev Session/delegation already verified during createSession
     * @dev Only checks session validity and nonce - no per-transaction signature required
     * @param user The user address
     * @param chainId The chain ID
     * @param to Destination address
     * @param value Amount of ETH to send
     * @param data Transaction data
     * @param nonce User's nonce (prevents replay attacks)
     */
    function executeTransaction(
        address user,
        uint256 chainId,
        address to,
        uint256 value,
        bytes calldata data,
        uint256 nonce
    ) external returns (bytes memory) {
        // Check session is active (delegation was verified during createSession)
        Session memory session = sessions[user][chainId];
        require(session.active, "No active session");
        require(session.expiresAt > block.timestamp, "Session expired");
        
        // Check nonce to prevent replay attacks
        require(nonce == nonces[user], "Invalid nonce");
        nonces[user]++;
        
        // Execute transaction - NO SIGNATURE VERIFICATION NEEDED
        // Session proves user authorized relayer to execute transactions
        (bool success, bytes memory returnData) = to.call{value: value}(data);
        require(success, "Transaction failed");
        
        // Generate tx hash for event (not used for verification)
        bytes32 txHash = keccak256(abi.encodePacked(user, chainId, to, value, data, nonce, block.timestamp));
        emit TransactionExecuted(user, to, value, data, txHash);
        
        return returnData;
    }

    /**
     * @notice Revoke a session
     * @param chainId The chain ID
     */
    function revokeSession(uint256 chainId) external {
        sessions[msg.sender][chainId].active = false;
        emit SessionRevoked(msg.sender, chainId);
    }

    /**
     * @notice Check if session is active
     */
    function isSessionActive(address user, uint256 chainId) external view returns (bool) {
        Session memory session = sessions[user][chainId];
        return session.active && session.expiresAt > block.timestamp;
    }

    /**
     * @notice Recover signer from signature
     */
    function recoverSigner(bytes32 hash, bytes memory signature) internal pure returns (address) {
        require(signature.length == 65, "Invalid signature length");
        
        bytes32 r;
        bytes32 s;
        uint8 v;
        
        assembly {
            r := mload(add(signature, 32))
            s := mload(add(signature, 64))
            v := byte(0, mload(add(signature, 96)))
        }
        
        if (v < 27) {
            v += 27;
        }
        
        require(v == 27 || v == 28, "Invalid signature");
        
        return ecrecover(hash, v, r, s);
    }

    // Allow contract to receive ETH
    receive() external payable {}
}
