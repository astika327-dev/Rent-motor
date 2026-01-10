// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title BookingAnchor
 * @dev Smart contract untuk anchoring booking hashes ke blockchain
 * @notice Hanya menyimpan hash + bookingRef + timestamp, BUKAN data personal
 * 
 * Use case: Tamper-evident audit trail untuk rental motor
 * - Anti manipulasi data booking
 * - Bukti integritas untuk dispute resolution
 * - Audit trail untuk admin/partner/owner
 */
contract BookingAnchor {
    // Owner contract (admin yang bisa anchor)
    address public owner;
    
    // Mapping bookingRef => hash terakhir
    mapping(string => bytes32) public bookingHashes;
    
    // Mapping bookingRef => jumlah anchors
    mapping(string => uint256) public anchorCount;
    
    // Struct untuk menyimpan anchor detail
    struct Anchor {
        bytes32 hash;
        uint256 timestamp;
        string action;  // CREATED, CONFIRMED, PICKED_UP, RETURNED, etc.
    }
    
    // Mapping bookingRef => array of anchors
    mapping(string => Anchor[]) public bookingAnchors;
    
    // Event yang di-emit saat anchor berhasil
    event BookingAnchored(
        string indexed bookingRef,
        bytes32 hash,
        string action,
        uint256 timestamp,
        uint256 anchorIndex
    );
    
    // Event untuk ownership transfer
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    constructor() {
        owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);
    }
    
    /**
     * @dev Anchor booking hash ke blockchain
     * @param bookingRef Reference unik booking (contoh: BK-20260110-AB12C)
     * @param hash SHA-256 hash dari booking data (dalam bytes32)
     * @param action Aksi yang dilakukan (CREATED, CONFIRMED, dll)
     */
    function anchorBooking(
        string calldata bookingRef,
        bytes32 hash,
        string calldata action
    ) external onlyOwner {
        require(bytes(bookingRef).length > 0, "Booking ref cannot be empty");
        require(hash != bytes32(0), "Hash cannot be zero");
        require(bytes(action).length > 0, "Action cannot be empty");
        
        // Simpan anchor
        bookingAnchors[bookingRef].push(Anchor({
            hash: hash,
            timestamp: block.timestamp,
            action: action
        }));
        
        // Update hash terakhir
        bookingHashes[bookingRef] = hash;
        
        // Increment counter
        uint256 currentIndex = anchorCount[bookingRef];
        anchorCount[bookingRef] = currentIndex + 1;
        
        emit BookingAnchored(
            bookingRef,
            hash,
            action,
            block.timestamp,
            currentIndex
        );
    }
    
    /**
     * @dev Batch anchor multiple bookings dalam satu transaksi (gas efficient)
     * @param bookingRefs Array of booking references
     * @param hashes Array of hashes
     * @param actions Array of actions
     */
    function batchAnchorBookings(
        string[] calldata bookingRefs,
        bytes32[] calldata hashes,
        string[] calldata actions
    ) external onlyOwner {
        require(
            bookingRefs.length == hashes.length && 
            hashes.length == actions.length,
            "Arrays length mismatch"
        );
        require(bookingRefs.length <= 50, "Max 50 bookings per batch");
        
        for (uint256 i = 0; i < bookingRefs.length; i++) {
            if (bytes(bookingRefs[i]).length > 0 && hashes[i] != bytes32(0)) {
                bookingAnchors[bookingRefs[i]].push(Anchor({
                    hash: hashes[i],
                    timestamp: block.timestamp,
                    action: actions[i]
                }));
                
                bookingHashes[bookingRefs[i]] = hashes[i];
                
                uint256 currentIndex = anchorCount[bookingRefs[i]];
                anchorCount[bookingRefs[i]] = currentIndex + 1;
                
                emit BookingAnchored(
                    bookingRefs[i],
                    hashes[i],
                    actions[i],
                    block.timestamp,
                    currentIndex
                );
            }
        }
    }
    
    /**
     * @dev Verify apakah hash cocok dengan yang di-anchor
     * @param bookingRef Reference booking
     * @param hash Hash yang ingin diverifikasi
     * @return bool True jika hash cocok dengan anchor terakhir
     */
    function verifyLatestHash(
        string calldata bookingRef,
        bytes32 hash
    ) external view returns (bool) {
        return bookingHashes[bookingRef] == hash;
    }
    
    /**
     * @dev Get semua anchor history untuk sebuah booking
     * @param bookingRef Reference booking
     * @return Anchor[] Array of all anchors
     */
    function getBookingHistory(
        string calldata bookingRef
    ) external view returns (Anchor[] memory) {
        return bookingAnchors[bookingRef];
    }
    
    /**
     * @dev Get specific anchor by index
     * @param bookingRef Reference booking
     * @param index Index anchor
     */
    function getAnchorAt(
        string calldata bookingRef,
        uint256 index
    ) external view returns (bytes32 hash, uint256 timestamp, string memory action) {
        require(index < anchorCount[bookingRef], "Index out of bounds");
        Anchor memory anchor = bookingAnchors[bookingRef][index];
        return (anchor.hash, anchor.timestamp, anchor.action);
    }
    
    /**
     * @dev Transfer ownership ke address baru
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "New owner cannot be zero address");
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }
}
