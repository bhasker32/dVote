// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract VotingPlatform is Ownable {

    constructor() Ownable(msg.sender) {}

    struct Candidate {
        uint32 id;
        uint32 voteCount;
        string name;
    }

    struct Election {
        uint32 id;
        uint32 candidateCount;
        bool active;
        string title;
    }

    uint32 public electionCount;

    mapping(uint32 => Election) public elections;
    mapping(uint32 => mapping(uint32 => Candidate)) public candidates;
    mapping(uint32 => mapping(bytes32 => bool)) public hasVoted;

    event ElectionCreated(uint32 indexed id, string title);
    event CandidatesAdded(uint32 indexed electionId, uint32 count);
    event ElectionStarted(uint32 indexed electionId);
    event ElectionEnded(uint32 indexed electionId);
    event ElectionDeleted(uint32 indexed electionId);
    event VoteCast(uint32 indexed electionId, uint32 indexed candidateId, bytes32 indexed voterHash);

    // -----------------------------
    // CREATE ELECTION
    // -----------------------------
    function createElection(string memory _title) public onlyOwner {
        electionCount++;

        elections[electionCount] = Election({
            id: electionCount,
            title: _title,
            active: false,
            candidateCount: 0
        });

        emit ElectionCreated(electionCount, _title);
    }

    // -----------------------------
    // ADD MULTIPLE CANDIDATES
    // -----------------------------
    function addCandidates(uint32 _electionId, string[] memory _names) public onlyOwner {
        Election storage e = elections[_electionId];
        require(e.id != 0, "Election not found");
        require(!e.active, "Cannot add candidates to active election");

        for (uint i = 0; i < _names.length; i++) {
            e.candidateCount++;
            candidates[_electionId][e.candidateCount] = Candidate({
                id: e.candidateCount,
                name: _names[i],
                voteCount: 0
            });
        }

        emit CandidatesAdded(_electionId, uint32(_names.length));
    }

    // -----------------------------
    // START ELECTION
    // -----------------------------
    function startElection(uint32 _electionId) public onlyOwner {
        require(elections[_electionId].id != 0, "Election not found");
        elections[_electionId].active = true;
        emit ElectionStarted(_electionId);
    }

    // -----------------------------
    // END ELECTION
    // -----------------------------
    function endElection(uint32 _electionId) public onlyOwner {
        require(elections[_electionId].id != 0, "Election not found");
        elections[_electionId].active = false;
        emit ElectionEnded(_electionId);
    }

    // -----------------------------
    // DELETE ELECTION
    // -----------------------------
    function deleteElection(uint32 _electionId) public onlyOwner {
        Election storage e = elections[_electionId];
        require(e.id != 0, "Election not found");
        require(!e.active, "End election before deleting");

        delete elections[_electionId];
        emit ElectionDeleted(_electionId);
    }

    // -----------------------------
    // VOTE
    // -----------------------------
    function vote(uint32 _electionId, uint32 _candidateId, bytes32 _voterHash) public {
        require(elections[_electionId].active, "Election not active");
        require(!hasVoted[_electionId][_voterHash], "Already voted");
        require(_candidateId > 0 && _candidateId <= elections[_electionId].candidateCount, "Invalid candidate");

        candidates[_electionId][_candidateId].voteCount++;
        hasVoted[_electionId][_voterHash] = true;

        emit VoteCast(_electionId, _candidateId, _voterHash);
    }

    // -----------------------------
    // READ ELECTION
    // -----------------------------
    function getElection(uint32 _electionId)
        public
        view
        returns (
            uint32 id,
            string memory title,
            bool active,
            uint32 candidateCount
        )
    {
        Election storage e = elections[_electionId];
        return (
            e.id,
            e.title,
            e.active,
            e.candidateCount
        );
    }

    // -----------------------------
    // READ CANDIDATE
    // -----------------------------
    function getCandidate(uint32 _electionId, uint32 _candidateId)
        public
        view
        returns (
            uint32 id,
            string memory name,
            uint32 voteCount
        )
    {
        Candidate storage c = candidates[_electionId][_candidateId];
        return (
            c.id,
            c.name,
            c.voteCount
        );
    }
}