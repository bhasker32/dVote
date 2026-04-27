import { expect } from "chai";
import { ethers } from "hardhat";

describe("VotingPlatform", function () {
  let votingPlatform: any;
  let owner: any;
  let voter1: any;
  let voter2: any;

  beforeEach(async function () {
    [owner, voter1, voter2] = await ethers.getSigners();
    const VotingPlatform = await ethers.getContractFactory("VotingPlatform");
    votingPlatform = await VotingPlatform.deploy();
    await votingPlatform.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await votingPlatform.owner()).to.equal(owner.address);
    });

    it("Should have 0 elections initially", async function () {
      expect(await votingPlatform.electionCount()).to.equal(0);
    });
  });

  describe("Election Management", function () {
    it("Should create an election", async function () {
      await votingPlatform.createElection("Presidential Election");
      expect(await votingPlatform.electionCount()).to.equal(1);
      
      const election = await votingPlatform.getElection(1);
      expect(election.title).to.equal("Presidential Election");
      expect(election.active).to.equal(false);
      expect(election.candidateCount).to.equal(0);
    });

    it("Should allow batch adding candidates", async function () {
      await votingPlatform.createElection("Presidential Election");
      await votingPlatform.addCandidates(1, ["Alice", "Bob", "Charlie"]);

      const election = await votingPlatform.getElection(1);
      expect(election.candidateCount).to.equal(3);

      const candidate1 = await votingPlatform.getCandidate(1, 1);
      expect(candidate1.name).to.equal("Alice");
      
      const candidate3 = await votingPlatform.getCandidate(1, 3);
      expect(candidate3.name).to.equal("Charlie");
    });

    it("Should not allow adding candidates to an active election", async function () {
      await votingPlatform.createElection("Test Election");
      await votingPlatform.startElection(1);
      
      await expect(
        votingPlatform.addCandidates(1, ["Alice"])
      ).to.be.revertedWith("Cannot add candidates to active election");
    });
  });

  describe("Voting Process", function () {
    beforeEach(async function () {
      await votingPlatform.createElection("Test Election");
      await votingPlatform.addCandidates(1, ["Alice", "Bob"]);
      await votingPlatform.startElection(1);
    });

    it("Should allow a user to vote using a hash", async function () {
      const voterHash = ethers.keccak256(ethers.toUtf8Bytes(voter1.address));
      await votingPlatform.vote(1, 1, voterHash);

      const candidate = await votingPlatform.getCandidate(1, 1);
      expect(candidate.voteCount).to.equal(1);
    });

    it("Should not allow voting twice with the same hash", async function () {
      const voterHash = ethers.keccak256(ethers.toUtf8Bytes(voter1.address));
      await votingPlatform.vote(1, 1, voterHash);

      await expect(
        votingPlatform.vote(1, 2, voterHash)
      ).to.be.revertedWith("Already voted");
    });

    it("Should not allow voting on an inactive election", async function () {
      await votingPlatform.endElection(1);
      const voterHash = ethers.keccak256(ethers.toUtf8Bytes(voter1.address));
      
      await expect(
        votingPlatform.vote(1, 1, voterHash)
      ).to.be.revertedWith("Election not active");
    });
  });
});
