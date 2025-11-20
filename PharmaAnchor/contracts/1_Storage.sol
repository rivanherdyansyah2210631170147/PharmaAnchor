
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PharmaAnchor {
    enum Role { None, Manufacturer, Distributor, Retailer, Consumer }

    struct User {
        address userAddress;
        Role role;
    }

    struct Batch {
        string batchId;
        string productName;
        string certificateHash;
        address currentOwner;
    }

    struct TransferRecord {
        address from;
        address to;
        uint256 timestamp;
    }

    mapping(address => User) public users;
    mapping(string => Batch) public batches;
    mapping(string => TransferRecord[]) private batchHistory;

    address public admin;

    event UserRegistered(address indexed user, Role role);
    event BatchCreated(string batchId, string productName, address indexed manufacturer);
    event BatchTransferred(string batchId, address indexed from, address indexed to);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Hanya admin");
        _;
    }

    modifier onlyRole(Role _role) {
        require(users[msg.sender].role == _role, "Role tidak diizinkan");
        _;
    }

    modifier onlyBatchOwner(string memory batchId) {
        require(batches[batchId].currentOwner == msg.sender, "Bukan pemilik batch");
        _;
    }

    constructor() {
        admin = msg.sender;
        users[admin] = User(admin, Role.Manufacturer); // default admin manufacturer
    }

    function registerUser(address _user, uint8 _role) external onlyAdmin {
        require(_role > 0 && _role <= 4, "Role tidak valid");
        users[_user] = User(_user, Role(_role));
        emit UserRegistered(_user, Role(_role));
    }

    function getUserRole(address _user) external view returns (uint8) {
        return uint8(users[_user].role);
    }

    function createBatch(
        string memory _batchId,
        string memory _productName,
        string memory _certificateHash
    ) external onlyRole(Role.Manufacturer) {
        require(batches[_batchId].currentOwner == address(0), "Batch sudah ada");

        batches[_batchId] = Batch(_batchId, _productName, _certificateHash, msg.sender);
        emit BatchCreated(_batchId, _productName, msg.sender);
    }

    function transferBatch(string memory _batchId, address _to)
        external
        onlyBatchOwner(_batchId)
    {
        batches[_batchId].currentOwner = _to;
        batchHistory[_batchId].push(TransferRecord(msg.sender, _to, block.timestamp));

        emit BatchTransferred(_batchId, msg.sender, _to);
    }

    function getBatch(string memory _batchId)
        external
        view
        returns (string memory, string memory, string memory, address)
    {
        Batch memory b = batches[_batchId];
        return (b.batchId, b.productName, b.certificateHash, b.currentOwner);
    }

    function getBatchHistory(string memory _batchId)
        external
        view
        returns (TransferRecord[] memory)
    {
        return batchHistory[_batchId];
    }
}

